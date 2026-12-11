# ADR-002: Native apps on both stores, and a website on its own domain

**Decided:** 11 December 2026, by Eshan. **Replaces:** the web wrapper for
Android (`docs/ANDROID.md`, `android/twa-manifest.json` and its build, all
retired the same day) and the plan for iPhone users to add the website to the
Home Screen.

## What was decided

- **The name is Project You**, as Deepika's logo writes it (first decided as
  "Project YOU" and changed the same day). It is in `lib/brand.ts` and
  `website/site.config.json`. The logo is hers and the only one
  (`brand/project-you-logo.png`); the icons are made from it.
- **The domain is projectyoubydeepika.com**: the website at the bare address,
  the web app at `app.projectyoubydeepika.com`.
  Deepika is still the coach inside it, never the brand.
- **Proper apps on Google Play and the Apple App Store**, built the way
  FitRocks Friends was (`CuriousCoderAgent/fitrocks-friends`, branch
  `claude/launch`, folder `mobile/`): one Expo (React Native) app, built in the
  cloud with EAS, with `development`, `preview` and `production` profiles.
  Android goes to Play internal testing, then a closed test. iOS goes to
  TestFlight through EAS Submit, and the listing goes up through EAS Metadata.
- **The app is for members.** Deepika's console stays on the web.
- **A website on its own domain**, like fitrocks.app: the site in `website/`
  and the web app, with `/support`, `/privacy`, `/terms` and
  `/account-deletion`, and a support address on the domain for both listings.
- **The same accounts as FitRocks** unless Eshan says otherwise: Apple
  Developer (Individual, team `QVZT4CXR8L`, seller "Eshan Gupta"), the Play
  personal account "Eshan Gupta", and the same Expo account. Eshan makes every
  payment and types every password. Nothing goes to store review without his
  yes in chat.

## One server, and the rules stay on it

The phone app uses this repository's server and database through its `/api`
routes. There is no second backend: the records are Deepika's clients', and
they stay in one place (`CLAUDE.md`, *There are two apps now*).

- **Signing in** uses the same accounts and the same signed session cookie,
  held by the phone's own cookie store. No bearer tokens: `CLAUDE.md` rules
  out anything whose purpose is to let another application log in, and this
  is the same product, not another application. If cookies prove unreliable
  on a phone, that is a new decision with its own record.
- **The plan and the rules move to the server.** Today the browser rolls a
  member forward a day (`lib/dailyPlan.ts`, called from `lib/store.tsx`) and
  saves her whole document back with `PUT /api/state`. Two kinds of client
  doing that would drift apart and overwrite each other. So, in order:
  1. the server rolls the document forward before handing it out. Rolling
     twice in a day changes nothing (`npm run test:logic`), so the web keeps
     working untouched;
  2. the phone sends each change (an action done, a check-in, a message) to
     a small endpoint, which applies it with the same `lib/` functions,
     rather than a whole document;
  3. the web moves to the same endpoints.
- **What Deepika keeps private stays private.** Every endpoint reads and
  writes through `lib/privacy.ts`, as `/api/state` does now.

## Features that make it an app (App Store guideline 4.2)

Apple often rejects an app that is a website in a frame.

- **Native reminders**: push notifications through `expo-notifications`, sent
  by the existing reminder job, which goes on sending web push to the website.
  The reminder text never mentions health, so it is safe on a lock screen and
  in a push service's hands.
- **Sign in with Apple** on iPhone, because the app offers Continue with Google
  (guideline 4.8). FitRocks added it natively (`expo-apple-authentication`).
  Eshan creates the Apple key and keeps it; it never goes into chat. Google
  sign-in goes through the system browser, never an in-app web view, which
  Google refuses.
- **No watch or health-store data in the pilot** (ADR-001) unless Eshan changes
  that.

## The identifiers

The App Store already lists two apps called "Project You" (Kliq's wellness app
and Playwaze's), and Apple normally refuses a name another app is using, so
both store listings use the logo's own line, "Project You by Deepika" (22
characters of the 30 allowed). The name on screen and under the icon stays
"Project You".

The **bundle ID** (Apple) and **package name** (Google) are permanent once
used in a store, and Apple ties the bundle ID to the developer account at
the first signed build. They follow the domain, reversed, and are chosen
with it. Until Eshan confirms them there is no store record, no upload and
no signed iOS build. An Android development build on his own phone can use
a placeholder.

## Order of work

1. Name: done, along with the rename. Then the store-name check, and two or
   three domains with prices for Eshan to choose from and buy.
2. The website and the web app live on the domain: the pages the stores ask
   for, a support address on the domain, and Google sign-in told about the
   new address.
3. The server: the day rolled forward on the server, the endpoints the phone
   needs, and somewhere to keep a phone's push address.
4. `mobile/`: the Expo app. Sign in and create an account, first-run, Today
   with the check-in and actions, an action's three sizes, a session, Journey,
   Movement, food, messages, reports, Your account (including deleting it),
   reminders, Sign in with Apple.
5. EAS builds: development builds on Eshan's phones, then production builds
   to Play internal testing and TestFlight.
6. `docs/STORE_SUBMISSION.md` for both stores, with the same structure as
   FitRocks' (listing, Apple privacy labels, age rating, Play data safety,
   review notes), and a reviewer account per store. Reviewers get member
   accounts only, never Deepika's sign-in. `docs/PLAY-LISTING.md` is the
   starting point.
7. Eshan says yes, and the Claude on his PC fills in both consoles. The pilot
   is the closed test, and then production.

Store screenshots come from Eshan's own phone. Nobody generates or captures
them.

## What was rejected

- **The web wrapper** (a Trusted Web Activity on Android, the Home Screen on
  iPhone): it cannot go to the App Store at all, and the native plan covers
  both stores in one app.
- **A second backend**, such as Supabase the way FitRocks uses it: the
  records stay in one database, behind the rules already here.
- **Using the August Expo app as the base**
  (`CuriousCoderAgent/Deepika-Wellness-App-Created-by-ChatGPT`, `mobile/`,
  "Bharosa Wellness", `com.bharosawellness.app`). It is well behind today's
  product, so it is for reference and parts only. The "Bharosa Wellness"
  sign-in seen on Eshan's phone on 11 December is very likely a test build of
  it.
