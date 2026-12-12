# Google Play listing — copy and answers

Written 4 October 2026. Everything here describes what the app does today; if a
feature changes, change this with it. The product is **Project You** (11 December
2026). The apps are now native, on both stores (`docs/decisions/ADR-002-native-apps.md`),
and this page is the starting point for `docs/STORE_SUBMISSION.md`, which will
cover both. Push reminders and Sign in with Apple will add to the answers below.

Character counts are Google's limits, checked against the text below.

---

## Store listing

**App name** (30 max): `Project You by Deepika`, on both stores, as the logo reads. Apps called "Project You" are already on the App Store.

**Short description** (80 max, 71 used):

> Strength, energy and steadiness, with a real coach who knows your week.

**Full description** (4000 max, about 1,900 used):

```
Project You is a health-coaching app built around a real coach. You get a simple daily plan, a quick check-in on how you are feeling, and Deepika, a health coach and personal trainer, who reads what you log and talks with you about it.

It is made for the middle decades of life, when your body, your sleep and your time all change at once. The coaching adapts to you, and anyone ready to start is welcome.

WHAT IT DOES
- A daily plan in three sizes. Every action has a Minimum, a Target and a Stretch. Doing the minimum is a full win, not a consolation prize.
- No streaks to lose. Progress is shown as how many of the last 14 days included at least one healthy action, so one bad week never erases the rest.
- A 12-week journey in three phases: Stabilise, Build, Consolidate.
- A quick daily check-in on energy, sleep, stress and how you feel.
- Movement sessions with a how-hard-was-it rating, and a way to flag pain so your coach sees it.
- Protein logging in bowls, rotis and glasses. No calorie counting, no scales.
- A weekly reflection that your coach reads before you talk.
- Short reading chosen to match your goals.
- Space to record blood-report and body-composition values and see how they change over time. They go to your coach; the app records and charts them and does not interpret them.
- Messages with your coach.

WORKS WITH HEALTH CONNECT (OPTIONAL)
- If you choose to connect it, Project You reads your sleep, resting heart rate, heart rate variability, steps and exercise from Health Connect, so you and your coach can see how your week compares with your own usual. No scores to chase.
- It only reads, and never writes anything to Health Connect. Turn it off at any time, and the copy the app kept is deleted.

YOUR DATA
- Only what you enter, and what you choose to share from Health Connect, is stored, and only because the coaching needs it.
- Your coach can see it. No other member can. There are no public profiles, feeds or leaderboards.
- No ads, no selling your data, and no analytics trackers.
- Download a copy, or delete your account and everything in it, at any time from inside the app.

COACHING, NOT MEDICAL CARE
Project You does not diagnose anything, does not interpret test results and does not replace your doctor. If something about your health worries you, please see one.

You do not need a smartwatch or any other device: everything in the app works without Health Connect.
```

What the copy deliberately leaves out: any claim of AI (there is none), any
health outcome ("lose weight", "balance hormones"), any rating, download count or
testimonial (there is none yet), and any price (none decided). Play rejects
unsupported health claims, and a reviewer comparing the listing to the app should
find them agreeing.

**Category:** Health & Fitness. **Tags:** fitness, health coaching, wellness.

**Contact email:** an inbox someone reads (the same one as `SUPPORT_EMAIL`).
**Website:** the launch site (`website/`). **Privacy policy:** `/privacy` on the
app's domain.

---

## App content

Every answer below describes what the app does today, checked against the code
on 11 December 2026. The privacy page (`app/privacy/page.tsx`) says the same
things in words, and a reviewer compares the two.

**Privacy policy:** `/privacy` on the app's domain. **Account deletion:**
`/delete-account` on the app's domain; mandatory for an app with accounts, and
reviewers open it.

**Ads:** none. **Target audience:** 18 and over only. The privacy policy says
accounts are not offered to anyone under 18, and sign-up asks for an age of 18
or more. **News app, government app, financial features:** no.

**App access.** Everything is behind a sign-in. Make an ordinary member account
for Google's reviewers and give its username and password here, with one line:
"Sign in with these details. Anyone can also create an account from the first
screen." Never Deepika's own sign-in: her console holds every member's records.

**Content rating.** Not a game, and none of the listed content: no violence,
sexual content, bad language, drugs, gambling or purchases, and no location
sharing. One answer is yes: members exchange messages with their coach inside
the app, which the questionnaire counts as users interacting.

**Health apps declaration.** Tick what the app is: activity and fitness
(workouts and strength sessions), nutrition (food and protein logging), and
sleep and stress (both are rated in the daily check-in), as coaching for
general wellbeing. Tick nothing under Medical: it does not diagnose or treat
anything and does not interpret results. Not period tracking either: sign-up
asks once where a woman's cycle is, and nothing about it is tracked after
that.

**Health Connect** (ADR-001, 12 December 2026). The Android app reads Health
Connect, only if a member connects it, and never writes to it. Play Console →
App content → Health Connect asks for a reason for each permission; the app
asks for exactly five, all READ: `READ_SLEEP`, `READ_RESTING_HEART_RATE`,
`READ_HEART_RATE_VARIABILITY`, `READ_STEPS` and `READ_EXERCISE`. The reason
for each: "So the member and her coach can see how her week compares with her
own usual: one total a day, shown to her and her coach only." The rationale
screen Health Connect opens is the privacy policy (`/privacy`), routed by
`mobile/plugins/with-health-connect.cjs`.

**Data safety.**

- Collects or shares user data: **yes**. All of it encrypted in transit: **yes**.
- Account creation: **username and password**, and **OAuth** (Continue with
  Google). Delete-account address: as above.
- Deleting some data without deleting the account: **no**. Members can change
  what they entered; removing everything means deleting the account.
- **Shared with third parties: nothing.** The hosting and database companies
  process it on the app's behalf, which Play does not count as sharing;
  reminders travel through the phone's own notification service, encrypted;
  Google sign-in happens only when a member chooses it.
- None of it is processed only ephemerally, and none is used for advertising,
  analytics, marketing or fraud prevention.

| Play's data type | What it is here | Required or optional | Used for |
| --- | --- | --- | --- |
| Personal info → Name | The name on the account | Required | App functionality, account management |
| Personal info → Email address | Only with Continue with Google: that Google account's address | Optional | Account management |
| Personal info → User IDs | The username; with Google, Google's id for the account | Required | Account management |
| Personal info → Other info | Age, how they describe themselves (woman, man, or other), goals, what they will not do | Required | App functionality, personalisation |
| Health and fitness → Health info | Where they are now (for women, where their cycle is), asked at sign-up; energy, sleep, stress and symptoms; pain flags; blood-report and body-composition values they choose to enter; with Health Connect connected, a daily total of sleep, resting heart rate and heart rate variability | Required | App functionality, personalisation |
| Health and fitness → Fitness info | Workouts and how hard they were, actions done, food and protein logged; with Health Connect connected, steps and exercise a day | Optional | App functionality, personalisation |
| Messages → Other in-app messages | Messages with Deepika | Optional | App functionality |
| App activity → Other user-generated content | Weekly reflections, questions for the next call | Optional | App functionality |
| Device or other IDs | The address a phone's notification service gives for check-in reminders | Optional | App functionality |

Not collected: location, financial information, photos and videos, audio,
files and documents (a blood report's file stays on the phone; only its name
can fill in the title), calendar, contacts, web history, installed apps, and
app performance or crash data (there is no analytics or crash reporting).

---

## Graphics

| Asset | Size | State |
| --- | --- | --- |
| Phone screenshots | 1080 × 1920, 2 to 8 | Taken on Eshan's own phone, from the native app (ADR-002). Not generated. Keep the "voice note" card out of them: it is typed text shown with a play button. |
| App icon | 512 × 512 PNG | The figure from Deepika's logo (`public/icons/play-store-icon-512.png`, made by `brand/make-assets.mjs`). |
| Feature graphic | 1024 × 500 | To make: the name and the tagline. |

## Release notes (first release)

> First release. A simple daily plan, a quick check-in, and a coach who reads
> what you log.
