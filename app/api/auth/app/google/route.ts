/**
 * The phone app, starting "Continue with Google" (lib/appSignIn.ts, step 1).
 *
 * Answers with a key for the app to keep and the address its sign-in sheet
 * should open. Creating an account is checked here, as the website's form is
 * checked in ../../google: storage must be set up, and a join code, if one is
 * set, cannot be given from the app, so creating is refused in that case.
 */
import { NextResponse } from "next/server";
import { authSecret } from "@/lib/auth";
import { newAppStart, type AppIntent } from "@/lib/appSignIn";
import { isConfigured } from "@/lib/db";
import { appOrigin, googleConfig } from "@/lib/google";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!googleConfig()) return NextResponse.json({ error: "Google sign-in isn't switched on." }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as { intent?: unknown };
  const intent: AppIntent = body.intent === "create" ? "create" : "signin";

  if (intent === "create") {
    if (!isConfigured()) return NextResponse.json({ error: "Accounts aren't set up on this deployment yet." }, { status: 503 });
    if (process.env.SIGNUP_CODE?.trim()) {
      return NextResponse.json({ error: "Creating an account needs Deepika's join code. Create it on the website, then sign in here." }, { status: 403 });
    }
  }

  const { key, start } = newAppStart(intent, authSecret());
  const url = new URL("/api/auth/google", appOrigin(req.url));
  url.searchParams.set("app", start);
  return NextResponse.json({ url: url.toString(), key });
}
