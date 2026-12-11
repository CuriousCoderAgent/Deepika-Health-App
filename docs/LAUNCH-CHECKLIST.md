# Launch checklist

Written 4 October 2026. One page: what is live, what changed in the launch pass,
and the short list of things only the owner can do.

---

## What is live

| | State |
| --- | --- |
| **The app** (Vercel, `deepika-health-app`) | Running on its own Neon database with `AUTH_SECRET`, `COACH_PASSWORD` and `MEMBERS` set; no demo credentials shown. Sign-up is **open to anyone with the link**, with no join code (decided 10 December 2026). Previews of other branches need a Vercel sign-in (since 10 December 2026); the production address stays open to everyone. |
| **The website** (Vercel, `deepika-health-site`) | Live at **https://deepika-health-site.vercel.app** since 17 October 2026 — its own project, separate from the app and its database, built from `website/` on every push to `main`. Vercel Authentication is off on it, previews included, so any link to it opens for anyone; it has no database and no secrets to protect. `noindex` until the name is final. |
| **The Android app** | The pipeline builds a real bundle (`.github/workflows/android.yml`), signed with a throwaway key until the owner adds the upload-key secrets. **Nothing is published.** |

## Fixed in the launch pass

These were found by checking what a *real* member and a *real* Deepika would see,
which the sample cohort had been hiding:

- **A real member's Today was empty for ever**, and "today" never advanced. New
  members now start on a starter plan (Deepika's own progression), the day rolls
  forward, the programme week advances, and each day builds at most three
  actions. Tested, including against a real Postgres.
- **Deepika's private notes were being sent to the members they were about**,
  inside each member's own document, hidden only by the screen. The server now
  strips them on read and refuses them on write.
- **Deepika's console briefly showed six fictional women on every load**, even
  after she had removed them. It now waits for the real data.
- The privacy and deletion pages **told people to email a made-up address**. With
  no address configured they now say to contact Deepika directly.
- A woman who joined that morning was flagged as "nothing recorded". She now gets
  a welcome prompt (Radar rule R11) instead.
- Stale text removed: "Fictional members, no real health data", a hardcoded
  "Sunday, 9 August", "six of twenty places filled", "in this prototype".

New for launch: an **invite panel** (the message to send, with the link and join
code, one tap to WhatsApp), **temporary-password reset** by Deepika, members
**changing their own password**, **download my data**, a **share** button,
**one-click removal of the sample members**, and demo seeding made opt-in.

---

## Added since launch (16 October 2026)

- **Type what you ate.** "Do roti aur dal" or "2 phulka, palak paneer and a bowl
  of curd" becomes entries she checks before saving — Hinglish, fractions,
  grams and household portions understood. It is a word matcher against the
  food list, not AI, and says so; anything it does not know is handed back to
  her, never guessed. Phone keyboards' microphones make it voice logging too.
- **Welcome back.** After two quiet days, Today opens with "Good to see you back.
  Nothing reset — we are continuing", frames the day around the minimum, and
  hides the fortnight band that would only draw the gap. It never says how long.
- **Names in Deepika's console**, with a per-device **privacy screen** (initials
  only) for when someone can see her screen.
- **Drafts for Deepika's messages** — hello, gentle check-in, welcome back and
  others — suggested by each member's Radar flags, and a **Write to her** button
  on Radar cards that opens the draft ready to edit. Nothing is sent for her.
- **Check-in reminders**, opt-in, at most one a day, fewer when someone goes
  quiet (`docs/DEPLOYMENT.md` → *Reminders*).
- **Add to Home Screen** offer, once, after the first check-in — on an iPhone the
  only way reminders can work.

## Added 24 November 2026

**For members**

- **Done in one tap.** The circle beside each action on Today opens the three
  sizes — Minimum, Target, Stretch, as equals — plus "not today" with a reason,
  and an Undo afterwards. A strength session still goes to the session page,
  because that is where effort and pain are recorded.
- **The check-in folds away** to one line once answered, with Change.
- **Her last 14 days**, day by day, from the consistency band. Yesterday can
  still be marked — forgetting to tap is not the same as not doing it — and a
  session marked that way is saved on yesterday, not today.
- **Insights that can be read.** One range control (2 weeks / Journey), her own
  energy, sleep and calm ratings on a labelled chart she can tap across,
  protein against the target Deepika set, and the same numbers as a table.
  Descriptive only: nothing is scored or interpreted.

**For Deepika**

- **Find a member** from anywhere (`/` or Ctrl+K), and a phone bar with the
  four screens she lives in and the rest behind More.
- **The day in four numbers** on the Radar — here today, waiting for a reply,
  sessions by tomorrow, gone quiet — and a Members list that says when each
  woman was last here.
- **Her last 7 days** on a member's page: what she did each day, how she rated
  it, what she wrote, and any pain flag.

**Fixed — found by running the app as a member and as Deepika, end to end**

- **A pain flag never reached Deepika.** A member who flagged that something
  hurt was told "Deepika will see this before anything else today. Do not do
  the next session until she has replied" — and nothing told Deepika. It is now
  Radar rule R12, first in Needs attention for four weeks or until handled,
  with a reply draft that asks what happened and holds the next session.
- **"Handled" was for ever.** Marking "session tomorrow" as handled once hid
  every later session for that member; the same for messages and quiet spells.
  Handled now means that one flag: a new session, message, symptom report or
  pain flag always shows, and a pattern comes back after a week if it is still
  true. There is an Undo. **Anything Deepika marked handled before this
  release reappears once** — that is the fix working, not a fault.
- **A comeback was not celebrated** if she marked two things on the day she
  returned.
- **"Your sleep was more disrupted than usual… We've made today lighter"** was
  shown to anyone who checked in by mood two days running without rating sleep,
  and nothing made her day lighter. It now appears only when she really rated
  sleep low, and says only that.

## Added 24 November 2026, later the same day

**Security**

- **Next.js 14.2.35**, the last release of the 14 line. That line no longer
  gets security fixes: 26 advisories against it are fixed only in Next 15.5 or
  16. All 26 were read against this app. Thirteen come through two things Next
  leaves switched on whether an app uses them or not — its image-resizing
  address and POSTs to a page — and both are now shut, with end-to-end checks
  that they stay shut. Most of the rest need something the app does not have.
  What is left, and what must not be added until the app moves to Next 16, is
  in `docs/DEPLOYMENT.md` under *The Next.js version*. **The move to Next 16 is
  the real fix** — made the same day; see the next section.

**Fixed**

- **One session, one record.** Opening today's session again and saving it
  added a second record — and a second pain flag for Deepika. Saving again now
  updates the first, and the form opens on what she already said, so a pain
  flag cannot be unticked by tapping through. If she adds to what she wrote
  about pain after Deepika marked it handled, it comes back.
- **"First action after 5 inactive days"** was four inactive days. It now says
  "First action in 5 days", counted the same way as "Nothing recorded for 5
  days".
- **Dates on what she saves** were London's, which is yesterday's until 5:30 in
  the morning in India. They are India's.

**For Deepika**

- **The console no longer calls every member "her".** It uses what each member
  said when they joined — she, he, or they — and "they" for anyone who joined
  before the question was asked. Nothing changes for a member who said she is
  a woman.
- **Fourteen lines of the module library were reworded** so that anyone
  assigned a module can read them about themselves: "She can carry shopping in
  one hand…" is now "Carrying shopping in one hand…". Members see these lines
  too, under *What better looks like*. The meaning is unchanged, but they are
  Deepika's library — worth her reading them once.

**Built switched off, and switched on that evening**

- **Continue with Google.** Members can create an account, and sign in, with
  their Google account instead of a username and password; a member who
  already has a password can connect Google from *Your account*. No screen
  mentioned it until two keys from Google were set in Vercel, which they were
  the same evening: the live sign-in page now offers it. It asks Google only
  who she is, keeps her address and Google's id for her account, and tells
  Google nothing she logs. What has and has not been tried on the live site
  is item 12 below — **members have not been told yet, and should not be
  until that item is done.**

## Moved to Next.js 16 (24 November 2026)

- **Next.js 16.4.6 and React 19.3.1.** The 16 line gets security fixes until
  about October 2027, and `npm audit --omit=dev` finds nothing. The two doors
  shut on 14 stay shut, because the same two places have produced the worst
  advisories on 16 as well. What changed, and what is still off-limits, is in
  `docs/DEPLOYMENT.md` under *The Next.js version*.
- **Checked on the production build here:** the build, the logic tests, lint,
  all 121 end-to-end checks, and a click-through against a local Postgres —
  signing up with a join code, the food log, every member and coach screen,
  reminders, a password change and a reset by Deepika, her private notes
  staying private, and deleting an account.
- **Checked on a Vercel preview of it**, by opening addresses only: the build,
  `/api/health`, the sign-in page, and that a signed-out visitor to the
  console is sent back to sign in. **Not checked there:** signing in and
  saving. A preview uses the live database (see *Known limits*), so no test
  account was made on one — item 13.
- **Vercel's image service was open on the first Next 16 preview**, and is
  shut. On Next 14 the setting that switches resizing off also kept Vercel's
  own image service out of the deployment. On Next 16 Vercel builds
  differently and no longer reads that setting, so the first preview resized
  an icon for anyone who asked for one. It was never live. The app now tells
  the service it may resize nothing, and the preview refuses every request.
  `docs/DEPLOYMENT.md`, *The Next.js version*, has the address to open after a
  deploy to see that for yourself.

**Fixed with it**

- **"+ Add details" on Deepika's side did nothing.** On a member's page she
  could tap a mood for the member during a call, but the button for the rest —
  sleep, symptoms, a note — opened nothing, from the day it was added. It
  opens now, worded for her, and what she enters is marked as entered by her.

## Only the owner can do these

In rough order. Items 1–4 are small and should be done before anyone is invited.

1. **The website is deployed** (done 17 October 2026, see *What is live*). Left for
   later: give it its own domain in the `deepika-health-site` project's Domains
   settings once the name is chosen, then set `WEBSITE_PUBLIC_URL` there and
   redeploy. Optionally set its build ignore command to
   `git diff --quiet HEAD^ HEAD -- .` so it only rebuilds when the site changes.
2. **Sign-up is open, with no join code: decided 10 December 2026**, on the
   owner's word. `SIGNUP_CODE` stays unset. Anyone with the link can create an
   account and appears in Deepika's console, where the Radar flags a new member
   nobody has greeted yet. The website no longer mentions an invitation code.
   To change this later: set `SIGNUP_CODE` in Vercel (Production, and Preview
   too for as long as previews share the live database) and redeploy. The code
   is then shown to Deepika on the Members page and written into the invite
   message, and the website's "How do I join?" needs its sentence about a code
   back.
3. **Set `SUPPORT_EMAIL`** (app, in Vercel) **and `WEBSITE_SUPPORT_EMAIL`** (website)
   to an inbox someone reads. Play also requires a developer contact address.
4. **Sign in as Deepika → Members → *Remove sample members*** when you are ready
   for the console to show only real people.
5. **Choose the name.** Then change it in one pass: the app (page titles, manifest,
   launcher icon, privacy page), `lib/brand.ts`, `android/twa-manifest.json`
   (including the package ID — permanent from the first install), and
   `WEBSITE_BRAND` for the site. Do this *before* uploading anything to Play.
6. **Deepika: replace the "Meet Deepika" paragraph on the website** with her own
   words and a photo, and read the privacy page once — it speaks in her name.
7. **Android → Play** (needs your accounts; see `docs/ANDROID.md` for the full
   steps): generate the upload key on your own machine, add the three GitHub
   secrets, run the *Android build* workflow, create the app in Play Console,
   upload to **internal testing**, copy the **app signing** SHA-256 into Vercel as
   `ANDROID_CERT_SHA256`, redeploy, and check `/.well-known/assetlinks.json`.
   Then the forms: Data safety, content rating, App access, store listing
   (`docs/PLAY-LISTING.md`, which answers them question by question). A
   personal Play account must then run a closed test with at least 12 testers
   for 14 days before it can publish; the pilot can be that test
   (`docs/ANDROID.md`, *From a closed test to production*).
8. **Create a reviewer account** (sign up normally) and give it to Google under
   *App content → App access*.
9. **When the name is final**, set `WEBSITE_INDEXABLE=1`, `WEBSITE_PUBLIC_URL` and
   `WEBSITE_PLAY_URL` on the website project and redeploy.
10. **`CRON_SECRET` is set: done 10 December 2026.** A random 64-character
    value, stored in Vercel as a sensitive variable (it cannot be read back),
    for Production and Preview, and production redeployed. Vercel sends it to
    the scheduled reminder job, and the job refuses any call without it. Preview
    is included because previews share the live database. A preview built before
    that day still has no secret, but since the same day no preview opens
    without a Vercel sign-in (see *Known limits*). To change it, replace the
    value in Vercel and redeploy;
    nothing else holds it (`docs/DEPLOYMENT.md` → *Reminders*).
11. **Try a reminder on your own phone.** Sign in as a member, check in, accept
    the reminder offer, and wait for the 7:30 run. Delivery to a real phone could
    not be tested from the build environment (see *Not tested here*).
12. **Finish switching on Continue with Google.** The keys are set, for
    Production only, and the button is live (24 November). One thing was
    tried on the live site: signing in with a Google account that has no
    account here, which is correctly turned away. Still to do by hand, before
    telling members:
    - make one account with *Create your account → Continue with Google*, and
      delete it afterwards from *Your account* if it was only a test;
    - connect Google to an account that has a password, from *Your account*;
    - do the trip to Google and back once from the Android app and once from
      an iPhone's Home Screen. Neither has ever been tried.

    Then set `WEBSITE_GOOGLE_SIGN_IN=1` on the website's project, so the
    public page says people can join with Google. What exists at Google, and
    what happened on the first try, is in `docs/DEPLOYMENT.md` under
    *Signing in with Google → Switching it on*.
13. **Check the first deploy on Next 16.** It is the first build on Vercel
    with Turbopack, and the first with `proxy.ts` where `middleware.ts` was.
    Everything was tested on a production build, and a preview on Vercel was
    opened but not signed in to. Once it is live: open `/api/health`, sign in
    once as a member and once as Deepika, and save something. Then open
    `/_next/image?url=%2Ficons%2Ficon-192.png&w=64&q=75` — it must show an
    error, not a picture. If anything is off, Vercel's *Instant Rollback* puts
    the previous deployment back while it is looked at.

---

## Known limits at launch

Honest, so nobody is surprised later:

- **Reminders depend on the phone.** On an iPhone they need the app on the
  Home Screen and iOS 16.4 or later; in a private/incognito window they cannot
  be turned on at all. The app says so in each case.
- **Password recovery needs Deepika.** No email service. Fine for a coached
  cohort, not for people who find the app alone.
- **Sessions are not revoked** when a password changes (30-day cookie), and there
  is **no login rate limiting**.
- **Last write wins.** Two people editing the same member's document in the same
  second can drop one change. Theoretical at twenty members.
- **Documents grow.** Each member's record is one JSON document that grows daily
  and is rewritten whole on every save. Fine for months; worth splitting before
  it is large.
- **Report files are not stored**, only the values typed in. The app says so.
- **A preview is not a sandbox.** Vercel builds a preview of every branch, and
  in this project the database is connected to Production, Preview and
  Development alike, with the same passwords. So a preview reads and writes
  the members' real records, and opening `/api/health` on one applies that
  branch's database changes to the live database before anything is merged.
  Since 10 December 2026 a preview asks for a Vercel sign-in before it opens,
  so a stranger who comes across a preview link gets Vercel's sign-in page,
  not the app. That keeps strangers out; it does not make a preview safe for
  whoever is signed in. Until the database is taken off Preview — one
  setting, on the database's connection in Vercel → Storage;
  `docs/DEPLOYMENT.md`, *Before real members*, has the steps and the one
  order they must not be done in — treat a preview link as the live app: do
  not sign up test accounts on it, and send a Vercel share link for one (it
  skips the sign-in) to Deepika and nobody else.
- **Not tested here:** the Android build on a real phone, the website's web fonts
  (this environment cannot reach Google Fonts), the live deployment's sign-up
  with real email-less devices, and a reminder arriving on a real phone. The
  reminder path was tested through the API, a real Postgres, and Google's push
  service (which accepted the signed, encrypted request and rejected the test
  device as unknown, as it should); the browser's own subscribe step needs a
  real phone.
