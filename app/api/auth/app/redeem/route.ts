/**
 * The phone app, finishing "Continue with Google" (lib/appSignIn.ts, step 4).
 *
 * The code came back to the app from its sign-in sheet; the key never left the
 * app except to this server. Only the pair signs anyone in, and only within
 * two minutes of every check in ../../google/callback passing. The session is
 * started on this response, so it lands in the app's own cookie store.
 */
import { NextResponse } from "next/server";
import { authSecret } from "@/lib/auth";
import { redeemAppCode } from "@/lib/appSignIn";
import { readAccount } from "@/lib/db";
import { startSession } from "@/lib/sessionCookies";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { code?: unknown; key?: unknown };
  const user = redeemAppCode(body.code, body.key, authSecret());
  if (!user || user.role !== "member") {
    console.warn("[google] sign-in refused: the phone app's code was out of date, not one of ours, or came without its key");
    return NextResponse.json({ error: "That didn't work. Try Continue with Google again." }, { status: 401 });
  }
  // Deleted in the two minutes since? Then there is nothing to sign in to.
  if (!(await readAccount(user.sub).catch(() => null))) {
    return NextResponse.json({ error: "That account no longer exists." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true, role: user.role });
  await startSession(res, user);
  return res;
}
