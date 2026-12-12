/**
 * The app's only way to the server. Every call goes to the same /api routes
 * the website uses, on the same account and the same signed session cookie,
 * which the phone's own networking keeps between launches. There is no token
 * and no second way in (CLAUDE.md, "There are two apps now").
 */
import { ORIGIN } from "./config";
import type { Change, MemberDoc } from "./types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${ORIGIN}${path}`, {
      method,
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "No connection. Check your internet and try again.");
  }
  const answer = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new ApiError(res.status, answer.error ?? "Something went wrong. Try again.");
  return answer as T;
}

export const api = {
  signIn: (username: string, password: string) =>
    call<{ role: "member" | "coach" }>("/api/auth/login", "POST", { username, password }),
  /** A new account, open to anyone with the app, as on the website (no join code is set). */
  signUp: (name: string, username: string, password: string) =>
    call<{ role: "member" }>("/api/auth/signup", "POST", { name, username, password }),
  signOut: () => call<unknown>("/api/auth/logout", "POST"),
  /** Her record, already moved on to today by the server. Null for an account with nothing saved yet. */
  record: async () => (await call<{ configured?: boolean; doc?: MemberDoc | null }>("/api/state")).doc ?? null,
  /** One change, applied by the server with the website's own rules; answers with the record after it. */
  change: async (change: Change) => (await call<{ doc: MemberDoc }>("/api/member/ops", "POST", change)).doc,
  deleteAccount: () => call<unknown>("/api/account", "DELETE"),

  /** Which of Google and Apple the server can sign in with, so no button only fails. */
  methods: () => call<{ google: boolean; apple: boolean }>("/api/auth/app"),
  /** Google, step 1: a key to keep here, and the address for the sign-in sheet (lib/appSignIn.ts). */
  googleStart: (intent: "signin" | "create") => call<{ url: string; key: string }>("/api/auth/app/google", "POST", { intent }),
  /** Google, step 4: the code the sheet handed back, with the key only this app has. Starts the session. */
  googleRedeem: (code: string, key: string) => call<{ ok: true }>("/api/auth/app/redeem", "POST", { code, key }),
  /** Apple: a one-time nonce from the server, to pass to Apple. */
  appleTicket: () => call<{ nonce: string; ticket: string }>("/api/auth/app/apple"),
  /** Apple: what iOS gave back, checked by the server against Apple's keys. Starts the session. */
  apple: (body: {
    identityToken: string | null;
    authorizationCode: string | null;
    ticket: string;
    intent: "signin" | "create";
    name: string;
    typedName: string;
  }) => call<{ ok: true }>("/api/auth/app/apple", "POST", body),
};
