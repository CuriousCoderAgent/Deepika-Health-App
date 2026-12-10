# ADR-001: Reading data from members' smartwatches

**Status:** deferred past the pilot, not rejected.
**Decided:** 10 December 2026, by the owner, in a claude.ai chat.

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

## How decisions are recorded here

One file per decision in `docs/decisions/`, numbered in order. Write one
whenever a decision is made or reversed, with the reasons, the alternatives,
and what would change it. A conclusion without its reasoning hardens into a
rule nobody can question; the reasoning is what survives the end of a
conversation.
