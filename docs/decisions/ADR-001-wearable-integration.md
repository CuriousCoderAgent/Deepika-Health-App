# ADR-001: Reading data from members' smartwatches

**Status:** built for the launch build (1.0.1), Apple Health and Health
Connect, read-only and optional. Decided 12 December 2026 by Eshan, replacing
"deferred past the pilot". See *12 December 2026: in the launch build* below.
**First decided:** 10 December 2026, by the owner, in a claude.ai chat:
deferred past the pilot, not rejected.

**Where this copy comes from.** The decision was written up as ADR-001 in that
chat, which cannot write to this repository. This copy was written from that
chat's account of its record, pasted into a Claude Code session the same day.
Everything below is in that account except the last section, which says so. If
the original text turns up and differs, the original wins and this file should
be corrected to match it.

---

## The question

Why not read what members' smartwatches already record? The owner uses an app,
StressWatch, that reads everything from his Apple Watch.

## What was wrong before

`docs/PROJECT-BRIEF.md` said not to build around wearables because most watches
sold in India have little or no way for another app to read their data. That is
true of the cheap domestic brands — Noise, boAt, Fire-Boltt — and it was written
down as if it were true of all of them. It is not:

- **Apple Watch.** HealthKit gives an app read access to steps, heart rate,
  heart-rate variability, resting heart rate, sleep, workouts, respiratory rate
  and wrist temperature. That is how StressWatch works.
- **Android.** Health Connect is the equivalent.
- **Everything else.** Services such as Terra, Vital and Rook read Garmin, Oura,
  Whoop, Fitbit and others through one interface, so each brand does not have
  to be built separately.

So reading watch data is technically ordinary. The reasons for waiting are
about this app and this cohort, not about what is possible. Stating a
preference as a technical limit is how an unexamined rule gets into a project's
documents; this record replaces that one with its real reasons.

## Why not in the pilot

1. **The form factor.** HealthKit and Health Connect cannot be reached from a
   browser, and this is a web app. The Android app is a Trusted Web Activity:
   the same web app in a thin wrapper, with no native code. Reading watch data
   means a native app — React Native or Swift, App Store review, TestFlight —
   and a much slower loop of changes and reactions with Deepika.
2. **Coverage splits the cohort.** Some members will have an Apple Watch, some
   a domestic brand that shares nothing, and some no watch at all. The manual
   way in has to exist whatever happens, so a watch can only ever add to it.
   It cannot be what the app is built on.
3. **Little difference to Deepika's decisions yet.** The test case is Radhika's
   plan change in week 5 of the sample cohort: her plan was softened because
   she reported three low-energy days and poor sleep. A watch would have added
   sleep stages and a readiness score. Deepika would very likely have made the
   same call. Sleep staging from consumer devices also agrees poorly with
   clinical sleep studies.
4. **A new number to fail at.** This weighs heaviest. A woman in
   perimenopause whose body already feels unpredictable gains nothing from her
   watch announcing a readiness score of 38 on a morning she felt fine.
   Anxiety caused by sleep tracking is a recognised pattern, and it is the
   shame loop the whole product is designed to avoid
   (`docs/PROJECT-BRIEF.md`, §1 and §2).

## The rules for when it is built

Settled now, so that whoever builds it starts from them.

- **Opt-in and read-only.** Nothing is read until she turns it on, and the app
  never writes to her watch or her health store.
- **It fills in what she would otherwise type.** No new dashboard, no new
  screen of numbers. Two uses to start with: resting heart rate as a slow
  trend, and confirming that a session happened and how long it ran.
- **No scores, no readiness, no sleep stages, no rings to close.**
- **Every value from a device says so.** Its provenance source is `wearable`,
  which the app already has (`SourceType` in `lib/types.ts`), shown as the
  "device" chip (`components/ui.tsx`). It is mandatory, not optional.
- **The watch may confirm what she reports, and never contradicts her in the
  app.** If it says five hours of sleep and she says she slept fine, the app
  shows her answer.
- **In Deepika's console, device data is context.** It is never a check on
  whether a member is telling the truth, and no Radar rule compares what a
  member reported with what a device recorded.

## What would reopen this

The original record says what would reverse the decision, and that part did
not reach this copy. Until the original's list is pasted in, these are this
copy's reading of the reasons above, not the owner's words:

- The app becomes a native app for some other reason, which removes reason 1.
- Most of the cohort turns out to wear a watch that shares its data, which
  weakens reason 2.
- Deepika finds herself asking members for a number their watch already holds,
  often enough that typing it is a real burden — which answers reason 3.

Reason 4 does not go away; it is why the rules above exist.

---

## 12 December 2026: in the launch build

**Decided by Eshan, 12 December 2026:** watch data goes into the launch build,
not 1.1. The phone app reads Apple Health on an iPhone and Health Connect on
Android, shows it briefly on Today, and gives her and Deepika plain trends
built on it. Build 3 is not submitted; the launch is the next build, still
version 1.0.1.

**What moved.** Reason 1 above is gone: the app is a native Expo app now
(ADR-002), so HealthKit and Health Connect are within reach. Reasons 2 and 3
are unchanged and are why it stays optional. Reason 4 is unchanged and is why
the design rules below are written the way they are.

**The five rules it was built to** (Eshan's, 12 Dec):

1. **Apple Health is named plainly** wherever it is used ("Works with Apple
   Health", "from Apple Health"), with what is read, why, and that nothing is
   written back. FitRocks 1.0 was rejected under App Store guideline 2.5.1 for
   leaving this unclear.
2. **Read-only and optional.** It asks only for what it uses: sleep, resting
   heart rate, heart-rate variability, steps and workouts. The app works fully
   without a watch; the manual check-in stays the way in.
3. **Rules decide, models phrase.** Every trend comes from a fixed threshold
   in code (`lib/wearable.ts`), never from a prompt. No medical claims; the
   rules say they are not a diagnosis and not medical advice.
4. **No single score as a headline.** The worry in reason 4 stays a design
   rule: lead with plain-language trends against her own usual, and with what
   Deepika sees, never a number to fail at.
5. **It stays between her and Deepika**, and the screens say so.

**Which of the earlier rules changed.** One: "no new dashboard, no new screen
of numbers". Today now has a short card (up to four lines: sleep, steps,
resting heart rate, workouts), and tapping it opens her fortnight as two bar
rows and the same lines. It is still not a dashboard: no score, no
readiness, no sleep stages, no rings, no goal to hit. Everything else above
stands:

- opt-in and read-only;
- every value marked as from a device (provenance `wearable`, the "device"
  chip on Deepika's card);
- never contradicts her: nothing in the app compares what the watch says with
  what she reported;
- in the console it is context, and no Radar rule reads it.

**How it reads.** Her last 3 days against the 11 before. Sleep counts as
shorter at 15% under her usual, resting heart rate as higher at 8 beats over,
HRV as lower at 25% under. Steps and workouts are this week against the week
before. With too few readings, a line says it is still learning. When two or
more of sleep, resting heart rate and HRV are off at once, the card says that
bodies have weeks like that and that the smallest version of today still
counts in full: the product's answer to a bad week, not an alarm. The
thresholds are the ones FitRocks Friends uses, whose phone code this reuses.

**What is kept.** One total a day for each of the five, for the last four
weeks, in her own record. Turning it off on the You screen deletes that copy.
Only the phone writes it (`POST /api/member/ops`, op `wearable`); a save from
the website or the console keeps the stored copy as it is (`keepWearable` in
`lib/privacy.ts`), so an older copy of her record never wipes it.

**Where it lives.** `lib/wearable.ts` (the rules, shared by the phone and the
server), `mobile/src/healthStore.ts` (reading the phone's store),
`mobile/src/health.ts` (consent, syncing, turning it off),
`mobile/src/screens/Health.tsx` (the Today card, the fortnight, the You panel),
`components/FromHealth.tsx` (Deepika's card on the member page).

**Not done, on purpose:** sleep stages, wrist temperature, respiratory rate,
heart rate during sessions, and reading other brands through a service such as
Terra. Reading in the background is off; it reads when she opens the app.

---

## How decisions are recorded here

One file per decision in `docs/decisions/`, numbered in order. Write one
whenever a decision is made or reversed, with the reasons, the alternatives,
and what would change it. A conclusion without its reasoning hardens into a
rule nobody can question; the reasoning is what survives the end of a
conversation.
