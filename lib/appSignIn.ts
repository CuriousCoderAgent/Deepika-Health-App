/**
 * Signing in on the phone app with Google or Apple.
 *
 * The phone app keeps the website's session: the same signed cookie, in the
 * phone's own cookie store (docs/decisions/ADR-002-native-apps.md). What is
 * new is only how it gets one when the proof of who she is comes from Google
 * or Apple instead of a password. Nothing here hands out a token another
 * application could use; every route ends in startSession(), exactly like the
 * password route. The reasoning is in docs/decisions/ADR-003-phone-sign-in.md.
 *
 * GOOGLE. Google's page cannot run inside the app, and Google refuses embedded
 * web views, so the app opens the server's own Google flow in the system's
 * sign-in sheet. That sheet keeps its own cookies, not the app's, so a session
 * started there would never reach the app. Instead:
 *
 *   1. The app asks the server to start (POST /api/auth/app/google). The
 *      server makes a random key and returns it with an address. The address
 *      carries a sealed "start" holding the intent and a hash of the key —
 *      never the key itself.
 *   2. The sheet opens that address. The server checks the start, begins its
 *      ordinary Google flow (lib/google.ts) with the key's hash written into
 *      the attempt cookie, and sends her to Google.
 *   3. On the way back every check of the ordinary flow runs. Then, instead of
 *      a session, the sheet is sent to projectyou://auth with a sealed,
 *      two-minute code naming the account and the key's hash.
 *   4. The app sends the code and its key (POST /api/auth/app/redeem). The
 *      server opens the code, checks the key hashes to what the code names,
 *      and starts the session on that response, in the app's cookie store.
 *
 * Another app on the phone that claimed projectyou:// could see the code, but
 * not the key, which only ever travels between this app and the server over
 * HTTPS. It is PKCE, with the server holding the verifier's hash.
 *
 * APPLE. Sign in with Apple is native: the app gets an identity token from
 * iOS. The server first hands out a one-time nonce inside a sealed ticket
 * (GET /api/auth/app/apple); the app passes the nonce to Apple, and sends the
 * token back with the ticket. The token's signature is checked against
 * Apple's published keys — it passed through the phone, so unlike Google's it
 * cannot be taken on trust — and its issuer, audience (this app's bundle ID),
 * expiry and nonce. An account is matched by Apple's id for the person, never
 * by email address, as with Google.
 *
 * Revoking Apple's grant when an account is deleted needs a key from Eshan's
 * Apple developer account (APPLE_KEY_ID, APPLE_PRIVATE_KEY). Without it,
 * signing in works and nothing is revoked; with it, the refresh token Apple
 * issues at sign-in is kept and revoked when the account is deleted.
 *
 * Plain functions with no Next.js in them, so tests/logic.test.mjs can run
 * them. Server only: it reads AUTH_SECRET and the Apple key.
 */

import { createHash, createHmac, createPrivateKey, createPublicKey, randomBytes, sign, timingSafeEqual, verify } from "crypto";
import type { SessionUser } from "./auth";

/** Where the sign-in sheet hands back to the app. `scheme` in mobile/app.json. */
export const APP_RETURN = "projectyou://auth";

/** How long the app has to start the sheet once it has asked. */
export const START_SECONDS = 600;
/** How long a code from the sheet is good for. It is used within a second. */
export const CODE_SECONDS = 120;
/** How long an Apple nonce is good for. */
export const TICKET_SECONDS = 600;

export type AppIntent = "signin" | "create";

/* ------------------------------------------------------------------ seals */

/** Four kinds of sealed value, signed with one secret. The kind is part of
 *  what is signed, so none can ever be accepted as another — and none as the
 *  session cookie or the Google attempt, which use their own labels. */
type Kind = "app-start" | "app-code" | "apple-ticket";

function mac(kind: Kind, payload: string, secret: string): string {
  return createHmac("sha256", secret).update(`dw-${kind}.${payload}`).digest("base64url");
}

function sealed(kind: Kind, value: object, secret: string): string {
  const payload = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${payload}.${mac(kind, payload, secret)}`;
}

function opened(kind: Kind, token: unknown, secret: string, now: number): Record<string, unknown> | null {
  if (typeof token !== "string" || token.length > 4096) return null;
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length) return null;
  if (!same(signature, mac(kind, payload, secret))) return null;
  try {
    const value = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!value || typeof value !== "object" || typeof value.exp !== "number" || value.exp * 1000 < now) return null;
    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Same length and same characters, compared without stopping early. */
function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const random = () => randomBytes(32).toString("base64url");
const secondsFrom = (now: number, seconds: number) => Math.floor(now / 1000) + seconds;

/** The hash of the app's key that the start, the attempt and the code carry. */
export function keyHash(key: string): string {
  return createHash("sha256").update(key).digest("base64url");
}

/* ------------------------------------------------------------ Google, 1-2 */

export interface AppStart {
  intent: AppIntent;
  keyHash: string;
}

/** Step 1: a key for the app to keep, and the sealed start for the address. */
export function newAppStart(intent: AppIntent, secret: string, now: number = Date.now()): { key: string; start: string } {
  const key = random();
  return { key, start: sealed("app-start", { intent, keyHash: keyHash(key), exp: secondsFrom(now, START_SECONDS) }, secret) };
}

/** Step 2: the start, if it is ours, unedited and in date. */
export function openAppStart(token: unknown, secret: string, now: number = Date.now()): AppStart | null {
  const v = opened("app-start", token, secret, now);
  if (!v) return null;
  if ((v.intent !== "signin" && v.intent !== "create") || typeof v.keyHash !== "string" || v.keyHash.length !== 43) return null;
  return { intent: v.intent, keyHash: v.keyHash };
}

/* ------------------------------------------------------------ Google, 3-4 */

/** Step 3: the code the sheet hands to the app, for a member who passed every check. */
export function sealAppCode(user: SessionUser, forKeyHash: string, secret: string, now: number = Date.now()): string {
  return sealed("app-code", { user: { sub: user.sub, role: user.role, name: user.name }, keyHash: forKeyHash, exp: secondsFrom(now, CODE_SECONDS) }, secret);
}

/** Step 4: who the code signs in — only with the key whose hash it names. */
export function redeemAppCode(code: unknown, key: unknown, secret: string, now: number = Date.now()): SessionUser | null {
  if (typeof key !== "string" || key.length < 43 || key.length > 128) return null;
  const v = opened("app-code", code, secret, now);
  if (!v || typeof v.keyHash !== "string" || !same(keyHash(key), v.keyHash)) return null;
  const u = v.user as Record<string, unknown> | undefined;
  if (!u || typeof u.sub !== "string" || !u.sub || typeof u.name !== "string" || (u.role !== "member" && u.role !== "coach")) return null;
  return { sub: u.sub, role: u.role, name: u.name };
}

/** Where the sheet goes at the end: the app, with a code or one word saying why not. */
export function appReturn(result: { code: string } | { error: AppError }): string {
  const url = new URL(APP_RETURN);
  if ("code" in result) url.searchParams.set("code", result.code);
  else url.searchParams.set("error", result.error);
  return url.toString();
}

/** The only reasons the app is ever told. The screen turns each into a sentence. */
export type AppError = "cancelled" | "no-account" | "unverified" | "coach" | "closed" | "failed";

/** The app's word for a page the website would have sent her back to. */
export function appErrorFrom(websitePath: string): AppError {
  const notice = new URL(websitePath, "https://x.invalid").searchParams.get("google") ?? "";
  if (notice === "cancelled" || notice === "no-account" || notice === "unverified" || notice === "closed") return notice;
  return "failed";
}

/* ------------------------------------------------------------------ Apple */

/** A nonce for Apple, and the sealed ticket that proves the server issued it. */
export function newAppleTicket(secret: string, now: number = Date.now()): { nonce: string; ticket: string } {
  const nonce = random();
  return { nonce, ticket: sealed("apple-ticket", { nonce, exp: secondsFrom(now, TICKET_SECONDS) }, secret) };
}

export function openAppleTicket(ticket: unknown, secret: string, now: number = Date.now()): string | null {
  const v = opened("apple-ticket", ticket, secret, now);
  return v && typeof v.nonce === "string" && v.nonce.length === 43 ? v.nonce : null;
}

export const APPLE_ISSUER = "https://appleid.apple.com";
export const APPLE_KEYS_URL = "https://appleid.apple.com/auth/keys";

/** The bundle ID the identity token must be for. Overridable only for tests. */
export function appleAudience(env: Record<string, string | undefined> = process.env): string {
  return env.APPLE_BUNDLE_ID?.trim() || "com.projectyoubydeepika.app";
}

export interface AppleJwk {
  kty: string;
  kid: string;
  alg?: string;
  n: string;
  e: string;
}

export interface ApplePerson {
  sub: string;
  /** May be a private relay address Apple made for this app. Not always given. */
  email: string | null;
}

export type AppleProblem = "malformed" | "key" | "signature" | "issuer" | "audience" | "expired" | "nonce";

/**
 * Who an Apple identity token is for, if every check passes. `keys` is Apple's
 * published key set (APPLE_KEYS_URL); the caller fetches it, so this stays a
 * plain function.
 */
export function verifyAppleToken(
  idToken: unknown,
  keys: AppleJwk[],
  expect: { audience: string; nonce: string },
  now: number = Date.now()
): { ok: true; person: ApplePerson } | { ok: false; problem: AppleProblem } {
  if (typeof idToken !== "string" || idToken.length > 8192) return { ok: false, problem: "malformed" };
  const parts = idToken.split(".");
  if (parts.length !== 3) return { ok: false, problem: "malformed" };
  const [h, p, s] = parts;
  let header: Record<string, unknown>;
  let claims: Record<string, unknown>;
  try {
    header = JSON.parse(Buffer.from(h, "base64url").toString("utf8"));
    claims = JSON.parse(Buffer.from(p, "base64url").toString("utf8"));
  } catch {
    return { ok: false, problem: "malformed" };
  }
  // RS256 only. A token naming any other algorithm — "none" above all — is refused.
  if (header.alg !== "RS256" || typeof header.kid !== "string") return { ok: false, problem: "malformed" };
  const jwk = keys.find((k) => k.kid === header.kid && k.kty === "RSA");
  if (!jwk) return { ok: false, problem: "key" };
  let good = false;
  try {
    const key = createPublicKey({ key: { kty: "RSA", n: jwk.n, e: jwk.e }, format: "jwk" });
    good = verify("RSA-SHA256", Buffer.from(`${h}.${p}`), key, Buffer.from(s, "base64url"));
  } catch {
    good = false;
  }
  if (!good) return { ok: false, problem: "signature" };

  if (claims.iss !== APPLE_ISSUER) return { ok: false, problem: "issuer" };
  const aud = claims.aud;
  if (!(aud === expect.audience || (Array.isArray(aud) && aud.includes(expect.audience)))) return { ok: false, problem: "audience" };
  if (typeof claims.exp !== "number" || claims.exp * 1000 < now) return { ok: false, problem: "expired" };
  // Apple copies the request's nonce into the token. Some set-ups hash it on the
  // phone first, so its SHA-256 is accepted too: either way it is the one this
  // server issued in the ticket, minutes ago.
  const hashed = createHash("sha256").update(expect.nonce).digest("hex");
  if (typeof claims.nonce !== "string" || !(same(claims.nonce, expect.nonce) || same(claims.nonce, hashed))) {
    return { ok: false, problem: "nonce" };
  }
  if (typeof claims.sub !== "string" || !claims.sub) return { ok: false, problem: "malformed" };

  const email = typeof claims.email === "string" && claims.email.includes("@") ? claims.email : null;
  return { ok: true, person: { sub: claims.sub, email } };
}

/** The name Apple gives the app the first time only, as she chose to share it. */
export function nameFromApple(given: unknown, fallback: unknown): string {
  const clean = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, 80) : "");
  return clean(given) || clean(fallback);
}

/* ------------------------------------------------ Apple: revoking on delete */

export interface AppleKey {
  teamId: string;
  keyId: string;
  privateKey: string;
  clientId: string;
}

/** The key for talking to Apple's token and revoke endpoints, if Eshan has set one. */
export function appleKey(env: Record<string, string | undefined> = process.env): AppleKey | null {
  const keyId = env.APPLE_KEY_ID?.trim();
  const privateKey = env.APPLE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  if (!keyId || !privateKey) return null;
  return { teamId: env.APPLE_TEAM_ID?.trim() || "QVZT4CXR8L", keyId, privateKey, clientId: appleAudience(env) };
}

/** The client secret Apple asks for: a short-lived ES256 JWT signed with that key. */
export function appleClientSecret(key: AppleKey, now: number = Date.now()): string {
  const enc = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const iat = Math.floor(now / 1000);
  const head = enc({ alg: "ES256", kid: key.keyId });
  const body = enc({ iss: key.teamId, iat, exp: iat + 300, aud: APPLE_ISSUER, sub: key.clientId });
  const signature = sign("sha256", Buffer.from(`${head}.${body}`), {
    key: createPrivateKey(key.privateKey),
    dsaEncoding: "ieee-p1363",
  }).toString("base64url");
  return `${head}.${body}.${signature}`;
}
