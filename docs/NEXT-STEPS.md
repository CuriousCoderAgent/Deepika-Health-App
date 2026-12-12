# Next steps

The one place that says what is waiting, on whom, and for what. Started 28
November 2026. Change it when something here moves, and delete what is done
instead of ticking it.

Two other lists exist and are not repeated here: what only the owner can do to
finish the launch (`docs/LAUNCH-CHECKLIST.md`), and the older build backlog
(`docs/PROJECT-BRIEF.md` §5, `docs/V1-ROADMAP.md`).

---

## 1. Make the app fit Deepika's method

**Waiting on:** a conversation with Eshan, and Deepika's answers. Nothing here
is built, and nothing should be until the questions below have answers.

### The three inputs

All three are to be read before deciding what changes.

| Input | Where it is | State |
| --- | --- | --- |
| The mock first call, 28 November | `docs/PILOT-FEEDBACK.md`, Round 2: twelve items, each checked against the code | Logged |
| Her workbook: intake form, first-call worksheet, physical assessment, Project You | `docs/COACHING-METHOD.md`: her structure, and a table of where the app differs | Logged |
| The survey of the women's groups | `docs/SURVEY.md`; the answers on the page named in section 2 | Reviewed, not sent |

The transcript and the workbook are personal and are not in the repository.
Eshan has them.

### How the conversation runs

The questions are drafted below so that most can be answered with a tick or a
line. Each says who it is for: **D** Deepika, **E** Eshan, **B** both. Each
answer becomes a build item in this file, smallest honest version first, and
the matching Round 2 item gets its status changed.

**If only six get answered, these six**, because the rest hang on them: A1,
B1, C1, D1, F1 and I1.

### A. The name, and who it is for

- **A1, decided 11 December 2026:** the app is called **Project You**, as
  Deepika's logo writes it, and the website gives the programme the same name. The rename
  is done (`CLAUDE.md`).
- **A2 (D)** By age, it is for: 30 and over · 35 and over · 38 to 50, as the
  brief says · wait for the survey.
- **A3 (D)** Post-partum women: from the start · later · no.
  *Adds an answer to "Where you are right now", and probably question J2.*
- **A4 (D)** The mock client was a man. Coach men too? Yes, the same programme ·
  case by case · no. *The app already lets a man join (Round 1, item 1).*

### B. The shape of the programme

- **B1 (D)** Length: twelve weeks, then round again with new goals · one arc of
  four to six months · something else.
  *The whole journey is twelve weeks today (`lib/starterPlan.ts`). The first
  answer needs almost no change; the second is a different product.*
- **B2 (D)** One-to-one calls: weekly · fortnightly · monthly · it varies by
  client.
- **B3 (D)** The goals are looked at again: every month · at a month and a half
  and at three months, with the assessment · only at the end.
- **B4 (D)** Must the intake form be filled in before the first call can
  happen? Yes · preferred, not required.

### C. The intake form

- **C1 (D)** A client fills it in: in the app, before the first call · in a
  separate form, as now · either.
- **C2 (D)** For each of the twenty questions in `docs/COACHING-METHOD.md`:
  keep as typed · make it multiple choice (and list the choices) · ask it in
  the call instead · drop it.
- **C3 (D)** Values and strengths: three picked from a list she writes · typed
  freely · asked in the call, not the form.
- **C4 (D)** Afterwards the client can: see and change her answers · see them
  only · neither.
- **C5 (D)** Relationship status and children: what do they change in a plan?
  *Asked so the app only holds what is used.*

### D. Goals

- **D1 (D)** One primary and one secondary, three at most: is that the rule
  for everyone? Yes · it varies.
- **D2 (D)** A goal is written into the app by: Deepika, in or after the call ·
  the client, and Deepika confirms.
- **D3 (D)** A goal carries a number (a distance, a measurement): always ·
  when there is one · never in the app.
- **D4 (D)** And a time? In the call she said she would not put one on a goal;
  the worked example on her sheet has one. Never · when the client wants one.
- **D5 (D)** The five dimensions are fixed as physical activity, nutrition,
  sleep, stress and lifestyle: yes · change to: ___.
  *The app files modules under movement, nutrition, sleep, hormonal and
  behaviour, which is not the same five.*
- **D6 (D)** The row per dimension (goals, pain points, barriers) is: for the
  client to see · her working sheet only.

### E. Behaviours

- **E1 (D)** "Two behaviours a week" in the call, "up to three per column" on
  the sheet. The rule is: two or three in all at any time · up to three in
  each area.
- **E2 (D)** Behaviours come from: the module library · written fresh for each
  client · both.
- **E3 (D)** Her ten most common behaviour goals, in her words.
  *So they can be offered instead of typed each time.*
- **E4 (D)** Does every behaviour have a smallest version that still counts?
  Yes · only some. *The app's Minimum → Target → Stretch assumes yes.*
- **E5 (D)** A barrier and its way round are: shown to the client, for example
  when she taps "Not today" · for the coach only.

### F. The physical assessment

- **F1 (D)** Measured by: her, in person · her, on video · the client, at
  home · some of each (which?).
- **F2 (D)** Step test or brisk walk: which one?
- **F3 (D)** Fixed at today, a month and a half and three months? Yes · other.
- **F4 (D)** The client sees her own numbers over time: all of them · some
  (which?) · none.
- **F5 (D, with her certifying body)** May the app show a reference beside a
  member's own number, such as waist under 36 inches? Checked, and yes ·
  numbers only · not asked yet.
  *This is the scope-of-practice line in `CLAUDE.md`. Numbers only is the
  default until someone qualified says otherwise.*
- **F6 (D)** Sleep, energy, gut, periods, pain and mood are recorded as: 1 to
  5 · yes or no · a line of text.

### G. Being answerable (Round 2, item 8)

- **G1 (D)** A nudge tied to one behaviour, at a time the client picks: yes ·
  not yet · no.
- **G2 (D)** When she does not answer, or says "not tonight", Deepika sees it:
  each time · only as a pattern over a week · never.
- **G3 (D)** The wording for a client who says "push me": the same as for
  everyone, no guilt · firmer, for those who ask.
  *The brief's research is against the second. Her call.*

### H. The daily line, vision and values (Round 2, item 7)

- **H1 (D)** The client writes her daily line in the app and sees it on Today:
  yes · no.
- **H2 (D)** Her vision and values are: kept in the app, where she can see
  them · spoken in the call and not kept.
- **H3 (D)** A vision board, with pictures: later · no.

### I. Recordings and AI (Round 2, item 6)

- **I1 (B)** Will calls with real clients be recorded? Yes, with her
  agreement · no.
- **I2 (B)** If yes, turned into notes by an AI tool? Yes · no · undecided.
  *A client's voice and health details would go to an outside provider. That
  needs her consent and a line in the privacy notice naming the provider.*
- **I3 (D)** The "key themes" on the worksheet: written by her · drafted by a
  tool (which one?).
- **I4 (B)** Should the app ever draft for Deepika, never to a member? Worth
  scoping · no.

### J. What stays hers (Round 2, item 10)

- **J1 (D)** Has her certifying body said how far a coach may go with a blood
  report in conversation? Asked, and the answer was: ___ · not asked yet.
- **J2 (D)** When a client has a condition, is a doctor's go-ahead needed
  before exercise starts? Yes, and the app should hold "cleared on <date>" ·
  no.
- **J3 (D)** People she would refer to — dietitian, gynaecologist, counsellor:
  has names · not yet.
- **J4 (D)** After the food log she gives: general guidance · a protein
  target · something fuller. *A coach's certification stops short of a meal
  plan; question 9 of the survey measures how many will ask for one.*

### K. After the call

- **K1 (D)** The three or four days of food are logged: in the app · as photos
  on WhatsApp · on paper.
- **K2 (D)** Should the log count water and other drinks? Yes · no.
  *It leaves them out on purpose today.*
- **K3 (D)** Eating out and ordering in: asked once, at intake · counted from
  the log.

---

## 2. The survey

**Waiting on:** a new form made from the script, then Deepika's word to send.

Where it stands on 29 November: her questionnaire is final and is what the
script builds (`docs/SURVEY.md`). The form that exists was made a day earlier
from an earlier set of questions, in the practice's own Google account, and
was sent to nobody. Its links are with Eshan and are deliberately not in this
repository, which is public.

1. **Make the form again**, in the same account: `docs/survey/make-google-form.gs`,
   then the three things to do by hand that `docs/SURVEY.md` lists. Move the
   old form and its spreadsheet to the bin, so the old link cannot be sent.
   The script has changed since the version that ran, so the first run is
   also its test.
2. She sends it.
3. **The answers page is switched from its made-up answers to the real ones.**
   Eshan to choose how (`docs/SURVEY.md`, *Where the answers go*): share the
   new sheet, view only, with the Google account his Claude's Drive connection
   uses, so the page reads it live; or share nothing and give the page an
   export without the name and contact columns. The live way has to be tried
   against the real sheet before it is relied on.
4. The answers are read against the three that would change plans
   (`docs/SURVEY.md`), and go into the conversation in section 1.

If a question or an option is reworded in the form, the script and the answers
page have to follow: the page matches on the exact words.

The answers page is a dashboard on Eshan's Claude account, listed under
Artifacts as "Deepika's health survey" and private until he shares it. Its
address is kept out of this repository too. It was rebuilt for the final
questionnaire on 29 November, and shows 48 made-up answers and says so.

---

## 3. The website

**Waiting on:** Deepika, to read it; Eshan, to say where "Ask for a place"
leads.

Redrawn on 28 November around her programme: her six promises, how the coaching
runs from the first conversation on, then the app, with four real screens of
it. It is a draft on the session branch. The live site does not change until
the branch is merged.

1. **Deepika reads the page.** Every line about what she does with a client is
   a promise in her name, taken from notes she headed "Draft (to evolve)", and
   one sentence is quoted as hers. `website/README.md` lists which lines.
2. **Her own paragraph and a photograph** for "Meet Deepika". The photograph
   goes in `website/src/` as `deepika.jpg` and appears on the next build.
3. **Where "Ask for a place" leads:** a WhatsApp link, a form, a booking page.
   It is one setting, `WEBSITE_ENQUIRY_URL`. Until it is set the page sends
   everyone to the app, where anyone can create an account.
4. **The names.** The page calls her programme "Project You" and the product by
   its working name, each from one setting, and never in the same sentence.
   Question A1 in section 1 decides both.
5. **Merge**, which publishes it. The site stays `noindex` until the name is
   final.

Four things the page says are still open questions in section 1, and it
changes if her answers differ: who it is for (A2, A3), three to six months
beside a twelve-week journey in the app (B1), "two or three" habits (E1), and
looking again at six weeks and three months (F3).

---

## 4. The apps and the domain

**Decided 11 December 2026:** native apps on Google Play and the App Store,
built the way FitRocks Friends was, and the website and web app on their own
domain. `docs/decisions/ADR-002-native-apps.md` has the reasons and the order.
It replaces the web wrapper for Android, which is retired.

**Live on the domain since 12 December 2026:** the website at
https://projectyoubydeepika.com (`www.` redirects there) and the app at
https://app.projectyoubydeepika.com. The four DNS records were added in
Cloudflare through its API connector, DNS only, each with a comment saying
what it is for. The phone app's server is the app's address.

**Waiting on Eshan:**

1. **Google sign-in on the app's own address.** In the Google Cloud console
   (project deepika-app-signin, the "Bharosa web" OAuth client), add
   `https://app.projectyoubydeepika.com/api/auth/google/callback` to the
   authorised redirect addresses. Until then the website's "Open the app"
   links stay on the Vercel address, where Google sign-in works; password
   sign-in works on both.
2. **The app ID is settled:** `com.projectyoubydeepika.app` on both stores.
3. **A support address on the domain: done.** Set up 12 December:
   `support@projectyoubydeepika.com` forwards to the FitRocks inbox (Cloudflare
   Email Routing, with its MX, SPF and DKIM records). A test email arrived in
   that inbox on 12 December, and the address is in the website's footer
   (`SUPPORT_EMAIL` in `website/site.config.json`). It is the contact address
   for both store listings.
4. **An Apple key for Sign in with Apple**, which he makes and keeps, now
   needed for revoking on delete (below). It never goes into chat.

**Then, in this repository:** the website on the domain, with `/support`,
`/privacy`, `/terms` and `/account-deletion`; the day rolled forward on the
server and the endpoints the phone needs; the Expo app in `mobile/`; EAS builds
to Play internal testing and TestFlight; and `docs/STORE_SUBMISSION.md`, with a
reviewer account per store (the iPhone half written 12 December: listing,
privacy answers, age rating, review notes, TestFlight, and the order of work). Then the Claude on Eshan's PC fills in both
consoles, once Eshan says yes.

The App Store already has apps called "Project You", so the App Store title
uses the logo's line, "Project You by Deepika". The name on screen stays
Project You. The domain is projectyoubydeepika.com, bought on 11 December.

**Started 11 December 2026, iPhone first:** the server applies a member's
changes for the phone (`POST /api/member/ops`), and `mobile/` has sign-in,
first-run (the website's six questions), Today, the conversation with Deepika
and the account screen, checked in a phone-sized browser against a local
server (`mobile/README.md`).

**12 December, on the way to TestFlight:** the Expo project
`@curiouscoderagent/project-you` exists and builds from GitHub; the bundle ID
is registered and the App Store Connect record exists (Apple ID 6846293739).
A simulator build, run on a cloud Mac, crashed at launch on iOS 27 when built
with Xcode 27; iOS builds are now pinned to the Xcode 26 image FitRocks' accepted
builds used, and the rebuilt app opens. Over-the-air updates are in, so after
the first store build JavaScript changes reach phones in minutes. The order of
work and every store answer: `docs/STORE_SUBMISSION.md`.

**Build 2 (1.0.0) is on TestFlight** (12 December): signed from Eshan's
desktop and installed on his iPhone 14 Pro.

**Google and Apple sign-in on the phone** (ADR-003, version 1.0.1) are built
and checked. Waiting on Eshan, in this order:

1. The app domain's Google callback,
   `https://app.projectyoubydeepika.com/api/auth/google/callback`, in the
   Google OAuth client (item 1 above). Without it Google refuses the phone.
2. A signed build of 1.0.1 from a computer, the same command as before: it
   adds the Sign in with Apple capability to the App ID.
3. A Sign in with Apple key (developer.apple.com, Keys, with Sign in with
   Apple for `com.projectyoubydeepika.app`), its ID and the .p8 file's text set
   in Vercel as `APPLE_KEY_ID` and `APPLE_PRIVATE_KEY`, so deleting an account
   revokes Apple's grant. Signing in works without it.

**Apple Health and Health Connect are in the launch build** (Eshan's
decision, 12 December, recorded in ADR-001). Build 3 is not submitted; the
launch is the next build, still version 1.0.1. The code is on `main` and
checked. Waiting on Eshan's desktop Claude, in this order:

1. Pull `main` and make the signed 1.0.1 build, the same command as before. It
   adds the HealthKit capability to the App ID along with Sign in with Apple
   (both entitlements are in `mobile/app.json`); if EAS asks to sync
   capabilities, the answer is yes.
2. The store text from `docs/STORE_SUBMISSION.md`: the description's "Works
   with Apple Health" part, the new review notes (the path to the Apple Health
   card replaces "It uses no HealthKit"), the TestFlight description. App
   Privacy gains no new type.
3. TestFlight: connect Apple Health on his iPhone and check that the Today
   card reads true to his week.

**No over-the-air update to 1.0.1 until that build has replaced build 3.**
Build 3 is 1.0.1 without the health modules; JavaScript that calls them would
reach it under the same runtime version and fail there.

Store screenshots: from Eshan's iPhone 14 Pro, scaled to 1290 × 2796
(`docs/STORE_SUBMISSION.md`, section 4).

**Decided 12 December:** availability is every country except the EU (some
first members are friends abroad; the EU needs a trader declaration with a
public address, see `docs/STORE_SUBMISSION.md` section 3).

**Later, for members outside India (not blocking the first friends):**

- **"Today" in each member's own time zone.** `lib/calendar.ts` makes
  every "today" India time, so abroad the day turns over at Indian midnight.
  Deferred by Eshan on 12 December while the only members abroad are close
  friends. Touches the daily plan, the Radar, reminders and Deepika's week
  view, so it gets its own change and tests.
- **The privacy policy for the US and the UK.** It is written for India's
  DPDP Act. US state consumer health-data laws (Washington's My Health My Data
  Act among them) and the UK GDPR expect more; draft the additions and have a
  lawyer check them before members are recruited there.

---

## 4a. Deepika's survey, revised 11 December

**Live since 12 December 2026** at https://projectyoubydeepika.com/survey, with
her revised questions (`docs/SURVEY.md`). The answers go to a spreadsheet in
the FitRocks Google account.

Before the link goes to a group:

1. **Deepika reads the website**: sending the link makes the whole site
   public (`website/README.md`, *What the page says*).
2. **The three checks by hand** in `docs/SURVEY.md`, *Making the form*: one
   test answer with a name and one without (then delete both), shuffle the
   options on questions 3, 4 and 8, and the settings.
3. **The 28 November form and its sheet** go to the bin, so the old link
   cannot be sent by mistake.

## 5. Small things waiting on the owner

Not in `docs/LAUNCH-CHECKLIST.md`, or easy to lose there.

- **Google sign-in, the untried half.** Create an account with Google, connect
  Google from Your account, and the round trip from the Android app and from
  an iPhone Home Screen. When those work, the website's "join with Google"
  line can be switched on (`WEBSITE_GOOGLE_SIGN_IN`). Checklist item 12.
- **Take the database off preview deployments.** Every preview still reads and
  writes the live database (`docs/DEPLOYMENT.md`, *Before real members*).
  Since 10 December a preview needs a Vercel sign-in, which keeps strangers
  out of it but leaves the database where it is.
- **Six branches left over from closed sessions** can be deleted on GitHub's
  branches page: `claude/eloquent-lovelace-absrff`, `claude/friendly-pasteur-gijc03`,
  `claude/inspiring-hawking-a4a367`, `claude/brave-goodall-32ntya`,
  `claude/adoring-meitner-2n6w7i` and `claude/adoring-meitner-2n6w7i-next15`.
- **Thirteen exercise pictures**, which Deepika should check for form before
  they go in (`public/exercises/README.md`).

---

## 6. Offered, not started

Each needs a yes.

- **A guard on the demo sign-in.** A deployment that has the database but not
  `AUTH_SECRET` and `COACH_PASSWORD` serves real records on public demo
  credentials. Nothing in the code stops it today (`CLAUDE.md`, Stack).
- **The daily line** (Round 2, item 7), which is small and stands on its own
  whatever the answers in section 1 turn out to be.
