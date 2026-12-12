/**
 * Sign in with Apple, from the phone app (lib/appSignIn.ts).
 *
 * GET: a one-time nonce for the app to pass to Apple, with a sealed ticket
 * that proves this server issued it.
 *
 * POST: the identity token iOS gave the app, the ticket, and what she wants
 * (signing in, or creating an account). The token is checked against Apple's
 * published keys; then, as with Google, an account is found by Apple's id
 * for her — never by email — and signing in never creates one.
 *
 * With the Apple key set (APPLE_KEY_ID, APPLE_PRIVATE_KEY), the one-off
 * authorization code is swapped for a refresh token and kept, so deleting the
 * account can revoke Apple's grant (app/api/account).
 */
import { NextResponse } from "next/server";
import { authSecret, type SessionUser } from "@/lib/auth";
import { createAppleAccount } from "@/lib/accounts";
import {
  APPLE_ISSUER,
  APPLE_KEYS_URL,
  appleAudience,
  appleClientSecret,
  appleKey,
  nameFromApple,
  newAppleTicket,
  openAppleTicket,
  verifyAppleToken,
  type AppleJwk,
} from "@/lib/appSignIn";
import { isConfigured, readAccountByApple, saveAppleRefresh } from "@/lib/db";
import { startSession } from "@/lib/sessionCookies";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const refuse = (error: string, status = 401, reason?: string) =>
  NextResponse.json(reason ? { error, reason } : { error }, { status });

export function GET() {
  if (!isConfigured()) return refuse("Accounts aren't set up on this deployment yet.", 503);
  return NextResponse.json(newAppleTicket(authSecret()));
}

/** Apple's keys, kept for an hour. A key Apple has just started using is fetched afresh. */
let cached: { keys: AppleJwk[]; at: number } | null = null;
async function appleKeys(kid?: string): Promise<AppleJwk[]> {
  const fresh = cached && Date.now() - cached.at < 3_600_000 && (!kid || cached.keys.some((k) => k.kid === kid));
  if (fresh && cached) return cached.keys;
  const res = await fetch(APPLE_KEYS_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`Apple's keys answered ${res.status}`);
  const body = (await res.json()) as { keys?: AppleJwk[] };
  cached = { keys: Array.isArray(body.keys) ? body.keys : [], at: Date.now() };
  return cached.keys;
}

function kidOf(token: unknown): string | undefined {
  try {
    const head = JSON.parse(Buffer.from(String(token).split(".")[0] ?? "", "base64url").toString("utf8"));
    return typeof head.kid === "string" ? head.kid : undefined;
  } catch {
    return undefined;
  }
}

export async function POST(req: Request) {
  if (!isConfigured()) return refuse("Accounts aren't set up on this deployment yet.", 503);
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const nonce = openAppleTicket(body.ticket, authSecret());
  if (!nonce) {
    console.warn("[apple] sign-in refused: the ticket was out of date, or not one of ours");
    return refuse("That took too long. Try Sign in with Apple again.");
  }

  let read: ReturnType<typeof verifyAppleToken>;
  try {
    read = verifyAppleToken(body.identityToken, await appleKeys(kidOf(body.identityToken)), { audience: appleAudience(), nonce });
  } catch (err) {
    console.error("[apple] could not check the token", err);
    return refuse("Apple couldn't be reached. Try again in a moment.", 503);
  }
  if (!read.ok) {
    console.warn(`[apple] sign-in refused: ${read.problem}`);
    return refuse("Apple didn't confirm that sign-in. Try again.");
  }
  const person = read.person;

  try {
    let account = await readAccountByApple(person.sub);
    let user: SessionUser | null = account ? { sub: account.userId, role: "member", name: account.name } : null;

    if (!user) {
      // Signing in never makes an account, as with Google: someone who already
      // has one would end up with a second, empty one.
      if (body.intent !== "create") {
        return refuse("No account uses this Apple ID yet. Tap “New here? Create your account”, then Sign up with Apple.", 404, "no-account");
      }
      if (process.env.SIGNUP_CODE?.trim()) {
        return refuse("Creating an account needs Deepika's join code. Create it on the website, then sign in here.", 403);
      }
      user = await createAppleAccount(person, nameFromApple(body.name, body.typedName));
      if (!user) {
        account = await readAccountByApple(person.sub);
        user = account ? { sub: account.userId, role: "member", name: account.name } : null;
      }
      if (!user) return refuse("The account couldn't be made. Try again.", 503);
    }

    await keepRefreshToken(user.sub, body.authorizationCode);
    const res = NextResponse.json({ ok: true, role: "member" });
    await startSession(res, user);
    return res;
  } catch (err) {
    console.error("[apple] sign-in failed", err);
    return refuse("Something went wrong. Try again.", 503);
  }
}

/** With the Apple key set, swaps the one-off code for a refresh token to revoke later. Never fatal. */
async function keepRefreshToken(userId: string, code: unknown) {
  const key = appleKey();
  if (!key || typeof code !== "string" || !code || code.length > 2048) return;
  try {
    const res = await fetch(`${APPLE_ISSUER}/auth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: key.clientId,
        client_secret: appleClientSecret(key),
        code,
        grant_type: "authorization_code",
      }),
    });
    const body = (await res.json().catch(() => ({}))) as { refresh_token?: string };
    if (res.ok && body.refresh_token) await saveAppleRefresh(userId, body.refresh_token);
    else console.warn(`[apple] the authorization code was not swapped (${res.status})`);
  } catch (err) {
    console.warn("[apple] could not swap the authorization code", err);
  }
}
