import Link from "next/link";
import { googleConfig } from "@/lib/google";
import { appleKey } from "@/lib/appSignIn";
import { SUPPORT_EMAIL } from "@/lib/support";
import { BRAND } from "@/lib/brand";

// Read when the page is asked for, not when the app was built: what it says
// about signing in with Google has to match whether that is switched on now.
export const dynamic = "force-dynamic";

export const metadata = {
  title: `Privacy — ${BRAND}`,
  description:
    `What ${BRAND} stores about you, who can see it, and how to have it deleted.`,
};

/**
 * The privacy policy, written from what the code actually does.
 *
 * Public and unauthenticated on purpose: the Play Store listing links to it,
 * and someone deciding whether to sign up has to be able to read it before
 * she has an account. Every claim here is checkable against the repository —
 * if the app changes, this changes with it.
 */


/** Last changed for Apple Health and Health Connect, and Sign in with Apple, in
 *  the phone app. Before that: the paragraphs about Google on 24 November
 *  2026, and the rest on 16 October. */
const UPDATED_WITH_APPLE = "12 December 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-[1.25rem] leading-tight">{title}</h2>
      <div className="mt-2 space-y-3 text-[15px] leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function Privacy() {
  // The two paragraphs about Google are only true where "Continue with Google"
  // is offered, so they are only shown there.
  const google = Boolean(googleConfig());
  // Deleting an account tells Apple to end the app's access only once the Apple
  // key is set (lib/appSignIn.ts), so the sentence saying so depends on it.
  const appleRevokes = Boolean(appleKey());
  return (
    <main className="min-h-dvh bg-paper">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <Link href="/" className="tap text-[13px] text-ink-soft hover:text-ink">
          ← {BRAND}
        </Link>

        <h1 className="mt-6 font-display text-[2rem] leading-tight">Privacy</h1>
        <p className="mt-2 text-[13px] text-ink-faint">Last updated {UPDATED_WITH_APPLE}</p>

        <p className="mt-6 text-[15px] leading-relaxed text-ink-soft">
          This app is used by a small number of people coached by Deepika. It
          holds things you tell it about your health, so it is worth being
          precise about what happens to that. Everything below describes what
          the app actually does, not what it might do later.
        </p>

        <Section title="What we store">
          <p>Only what you enter, and only because the coaching needs it:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Your name, the username you chose, and your password.</li>
            {google && (
              <li>
                If you sign in with Google: the email address of that Google
                account and the identifier Google uses for it, so the app
                knows you the next time. If your account was made that way,
                the name on your Google account is your name here and your
                username is made from it. We never see your Google password,
                and we ask Google for nothing else — not your contacts, your
                calendar or your files.
              </li>
            )}
            <li>
              Only if you connect Apple Health (on an iPhone) or Health Connect
              (on Android) in the phone app: one total a day for your sleep,
              resting heart rate, heart rate variability, steps and workouts,
              for up to the last four weeks. The app reads only these, only
              what you allow, and never writes anything to Apple Health or
              Health Connect. You and Deepika see them as plain trends against
              your own usual; they are never used for advertising, never sold
              and never shared with anyone else. Turning it off in the app
              deletes what was kept.
            </li>
            <li>
              If you use Sign in with Apple in the iPhone app: the identifier
              Apple uses for you with this app, and the email address Apple
              passes on, which may be a private address Apple makes that
              forwards to yours. If your account was made that way, your name
              here is the one you chose to share with Apple, or typed, and your
              username is made from it. We never see your Apple ID password.
            </li>
            <li>
              What you answered when you started: your age, how you describe
              yourself, where you are in your cycle or your training, your
              goals, and what you told us you will not do.
            </li>
            <li>
              What you log day to day: actions completed, how your energy,
              sleep and stress felt, symptoms you noted, workouts and how hard
              they were, and food you recorded.
            </li>
            <li>Messages between you and Deepika.</li>
            <li>
              If you turn on check-in reminders: the address your phone&rsquo;s
              notification service gives the app for your device, and whether
              you chose mornings or evenings. Nothing else, and it is removed
              when you turn reminders off, sign out, or delete your account.
            </li>
            <li>
              Values from any blood report or body composition reading you chose
              to upload. Uploading these is optional and separate — you can use
              everything else without it.
            </li>
          </ul>
          <p>
            When you type what you ate, the words are matched against the food
            list on your phone. Only the entries you choose to add are saved —
            the sentence itself is not kept or sent anywhere.
          </p>
          <p>
            Your password is stored as a scrypt hash, not as text. Nobody can
            read it back — not Deepika, not us, and not anyone who obtained a
            copy of the database. That is also why nobody can tell you what it
            was if you forget it. Deepika can set you a new temporary password,
            and you can change it yourself from your account screen.
          </p>
        </Section>

        <Section title="Who can see it">
          <p>
            Deepika, because she is coaching you. No other member can see your
            data, and there is no public profile, feed or leaderboard anywhere
            in the app.
          </p>
          <p>
            We do not sell it, rent it, share it for advertising, or use it to
            train anything. There is no advertising in this app.
          </p>
        </Section>

        <Section title="What Deepika does and does not do with it">
          <p>
            Deepika is a health coach and personal trainer. She reads what you
            log and uses her judgement to adjust your plan and talk to you about
            it.
          </p>
          <p>
            The app does not interpret your blood work or diagnose anything. It
            records the numbers and shows you how they have moved. Deciding what
            a result means is a doctor&rsquo;s job, and if something you upload
            needs medical attention Deepika will tell you to see one.
          </p>
        </Section>

        <Section title="Where it lives">
          <p>
            In a Postgres database, on servers run by our hosting providers, and
            reached only over encrypted connections. Your session is held in a
            signed, HTTP-only cookie, which means the page&rsquo;s own
            JavaScript cannot read it.
          </p>
          <p>
            A copy is also kept in your phone&rsquo;s browser storage so the app
            works while your connection drops. Signing out or deleting your
            account clears it.
          </p>
          <p>
            The app has no analytics, no tracking pixels and no third-party
            software watching what you do. One request goes to Google Fonts,
            which loads the typefaces and in doing so sees your IP address — the
            same as on most of the web.
          </p>
          {google && (
            <p>
              Only if you choose to sign in with Google, your browser goes to
              Google to confirm who you are and comes straight back. Google
              learns that you signed in to this app, and when. It is told
              nothing about what you log, and no Google software runs inside
              the app. You can disconnect it from your account screen if you
              also have a password.
            </p>
          )}
          <p>
            Apple Health and Health Connect are read on your phone, by the app.
            Apple and Google are told nothing by us about what is read, and no
            health data is stored in iCloud or sent to any service other than
            this app&rsquo;s own server.
          </p>
          <p>
            Only if you choose Sign in with Apple on an iPhone, your phone asks
            Apple to confirm who you are. Apple learns that you signed in to
            this app, and when, and nothing about what you log.
            {appleRevokes &&
              " If you delete your account, we also ask Apple to end this app’s access to your Apple ID."}
          </p>
          <p>
            Only if you turn on check-in reminders, each reminder travels
            through your phone&rsquo;s own notification service — Google&rsquo;s
            on Android, Apple&rsquo;s on an iPhone. The message is encrypted so
            that service cannot read it, and it never mentions anything about
            your health in any case: it is a short nudge to check in, written to
            be safe on a lock screen. Those are the only outside parties
            involved at all.
          </p>
        </Section>

        <Section title="Deleting everything">
          <p>
            Open <span className="font-medium text-ink">Your account</span> from
            the Today screen and choose delete. It removes your account and
            everything in it immediately — logs, check-ins, messages, uploads.
            There is no grace period, no archive, and no backup copy anyone can
            restore it from.
          </p>
          <p>
            If you cannot sign in,{" "}
            {SUPPORT_EMAIL ? (
              <>
                email{" "}
                <a className="font-medium text-effort-stretch underline" href={`mailto:${SUPPORT_EMAIL}`}>
                  {SUPPORT_EMAIL}
                </a>{" "}
                from the address Deepika knows you by
              </>
            ) : (
              <>contact Deepika directly, the way you normally reach her,</>
            )}{" "}
            and ask. See{" "}
            <Link href="/delete-account" className="font-medium text-effort-stretch underline">
              deleting your account
            </Link>
            .
          </p>
          <p>
            The one thing kept afterwards is the username itself, recorded so it
            is not reissued to someone else. Nothing about you is attached to
            it.
          </p>
        </Section>

        <Section title="How long we keep it">
          <p>
            While you have an account. There is no automatic expiry, because a
            record of how your energy moved over a year is the point of keeping
            it at all. When you delete your account it goes immediately.
          </p>
        </Section>

        <Section title="Your rights">
          <p>
            Under India&rsquo;s Digital Personal Data Protection Act you can ask
            what is held about you, have it corrected, and have it erased. The
            first you can download from your account screen, the second you can
            edit yourself, and the third is the delete button. For anything
            that is not covered by those,{" "}
            {SUPPORT_EMAIL ? (
              <>
                email{" "}
                <a className="font-medium text-effort-stretch underline" href={`mailto:${SUPPORT_EMAIL}`}>
                  {SUPPORT_EMAIL}
                </a>
              </>
            ) : (
              <>talk to Deepika, or write to her from the Coach tab in the app</>
            )}
            .
          </p>
          <p>
            You agreed to your data being stored when you started, and to
            uploading reports separately if you did. You can withdraw either by
            deleting your account.
          </p>
        </Section>

        <Section title="Children">
          <p>
            This is built for adults and accounts are not offered to anyone
            under 18.
          </p>
        </Section>

        <Section title="Changes">
          <p>
            If what the app does with your data changes, this page changes with
            it and the date at the top moves. Anything material will also come
            to you from Deepika directly, rather than only appearing here.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            {SUPPORT_EMAIL ? (
              <a className="font-medium text-effort-stretch underline" href={`mailto:${SUPPORT_EMAIL}`}>
                {SUPPORT_EMAIL}
              </a>
            ) : (
              <>Deepika, directly — or through the Coach tab in the app.</>
            )}
          </p>
        </Section>

        <p className="mt-12 border-t border-ink-line pt-5 text-[12px] leading-relaxed text-ink-faint">
          {BRAND} is coaching, not medical care. Nothing in the app is
          a diagnosis or a treatment plan. If something about your health worries
          you, please see a doctor.
        </p>
      </div>
    </main>
  );
}
