/**
 * Which ways of signing in the phone app may offer, so its sign-in screen
 * never shows a button that would only fail. Google only where its keys are
 * set (lib/google.ts); Apple wherever accounts can be stored, since checking
 * an Apple identity token needs only Apple's public keys (lib/appSignIn.ts).
 */
import { NextResponse } from "next/server";
import { isConfigured } from "@/lib/db";
import { googleConfig } from "@/lib/google";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ google: Boolean(googleConfig()), apple: isConfigured() });
}
