import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import {
  demoCredentials,
  readSessionToken,
  sessionCookieName,
  sessionsAreSecure,
} from "@/lib/auth";
import { isConfigured } from "@/lib/db";
import { googleConfig } from "@/lib/google";
import LoginForm from "./login/LoginForm";
import { BRAND } from "@/lib/brand";

export const dynamic = "force-dynamic";

/**
 * The way in. One login, no role picker.
 *
 * Which surface you land on is decided by the account, not by a choice on
 * screen — a member should never be shown a door marked "coach", and asking
 * someone to classify themselves before signing in is a prototype's habit,
 * not a product's.
 */
/**
 * What to say when "Continue with Google" comes back without signing her in.
 * The route (app/api/auth/google/callback) only ever sends one of these words;
 * anything else in the address is ignored, so nothing typed into it can put
 * its own sentence on this page.
 */
const GOOGLE_NOTICES: Record<string, { text: string; problem: boolean }> = {
  "no-account": {
    text: "No account here is connected to that Google account yet. New here? Choose “Create your account” below, then Continue with Google. Already have one? Sign in with your username, and connect Google from Your account.",
    problem: false,
  },
  cancelled: { text: "Google sign-in was cancelled. Nothing was changed.", problem: false },
  failed: {
    text: "Google sign-in didn’t go through. Please try again, or sign in with your username.",
    problem: true,
  },
  unverified: {
    text: "Google hasn’t confirmed that email address yet, so it can’t be used to sign in here.",
    problem: true,
  },
  code: { text: "That join code isn’t right.", problem: true },
  closed: { text: "Signing up isn’t open on this deployment. Deepika can add you.", problem: false },
};

export default async function Home(props: {
  searchParams: Promise<{ google?: string | string[]; mode?: string | string[] }>;
}) {
  const session = await readSessionToken((await cookies()).get(sessionCookieName)?.value);
  if (session) redirect(session.role === "coach" ? "/coach" : "/member");
  const searchParams = await props.searchParams;

  const insecure = !sessionsAreSecure();
  // Self-signup needs somewhere to put the account. An environment variable is
  // read-only at runtime, so without storage there is nowhere for a new
  // account to go and the option is not offered rather than offered and broken.
  // isConfigured() knows every name a provider might have used — see lib/db.ts.
  const canSignUp = isConfigured();
  const needsCode = Boolean(process.env.SIGNUP_CODE?.trim());
  const google = Boolean(googleConfig());
  const word = typeof searchParams?.google === "string" ? searchParams.google : "";
  const notice = google && Object.hasOwn(GOOGLE_NOTICES, word) ? GOOGLE_NOTICES[word] : null;

  return (
    <main className="relative min-h-dvh overflow-hidden bg-paper">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-40 h-96 w-96 rounded-full bg-marigold/[0.10] blur-3xl" />
        <div className="absolute -right-28 top-24 h-[26rem] w-[26rem] rounded-full bg-effort-min/25 blur-3xl" />
        <div className="absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-marigold/[0.07] blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-14">
        <header className="animate-rise text-center">
          {/* Deepika's logo, exactly as she made it (brand/), on the white it
              was made on. A plain <img>: next/image stays off (CLAUDE.md,
              "Two doors stay shut"). */}
          <div className="card mx-auto w-60 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.webp"
              alt="Project You by Deepika. Your journey to better health."
              width={512}
              height={512}
              className="block h-auto w-full"
            />
          </div>
          <h1 className="sr-only">{BRAND}</h1>
          {/* Deliberately names no age and no gender. The practice is built
              around women in midlife and the coaching reflects that, but the
              first line anyone reads should not turn away someone who came
              here ready to start. What makes this different is the coach, not
              the demographic. */}
          <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink-soft">
            Strength, energy and steadiness — built around your actual life,
            with someone who actually knows you.
          </p>
        </header>

        <div className="mt-8">
          <LoginForm
            canSignUp={canSignUp}
            needsCode={needsCode}
            google={google}
            notice={notice}
            startIn={searchParams?.mode === "create" ? "create" : "signin"}
          />
        </div>

        {insecure && (
          <div className="mt-6 rounded-xl border border-dashed border-ink-line bg-paper-sunk/50 p-3.5">
            <p className="label mb-1.5">Preview access</p>
            <p className="text-[13px] leading-relaxed text-ink-soft">
              Member:{" "}
              <span className="font-mono text-ink">{demoCredentials.member.username}</span> /{" "}
              <span className="font-mono text-ink">{demoCredentials.member.password}</span>
              <br />
              Coach:{" "}
              <span className="font-mono text-ink">{demoCredentials.coach.username}</span> /{" "}
              <span className="font-mono text-ink">{demoCredentials.coach.password}</span>
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-faint">
              Shared preview credentials, fine while the app holds only sample
              data. Set AUTH_SECRET, COACH_PASSWORD and MEMBERS in the
              deployment environment before anyone real signs in.
            </p>
          </div>
        )}

        {!canSignUp && !insecure && (
          <p className="mt-6 text-center text-[12px] leading-relaxed text-ink-faint">
            Signing up isn’t open on this deployment. Deepika can add you.
          </p>
        )}

        {/* This used to say "Preview build. Sample data, not real health
            records." That stopped being true the day the database went in and
            people started signing up, and a false reassurance about health data
            is the worst kind to leave lying around. */}
        <p className="mt-8 text-center text-[11px] leading-relaxed text-ink-faint">
          <Link href="/privacy" className="underline underline-offset-2 hover:text-ink-soft">
            Privacy
          </Link>
          <span className="px-2">·</span>
          <Link href="/delete-account" className="underline underline-offset-2 hover:text-ink-soft">
            Deleting your account
          </Link>
        </p>
      </div>
    </main>
  );
}
