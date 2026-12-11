# Project You — the phone app

The members' app for the App Store and Google Play: one Expo (React Native)
project, built in the cloud with EAS, the way FitRocks Friends was. Deepika's
console stays on the website. Why, and the order of work:
`docs/decisions/ADR-002-native-apps.md`.

## What is in it (11 December 2026)

- **Sign in, or create an account**, on the same accounts as the website.
- **Today**: the one-tap check-in, today's actions in their three sizes, "Not
  today", Undo, and a session logged with how hard it felt and whether
  something hurt.
- **You**: sign out, the privacy policy, and deleting the account and
  everything in it, which both stores require inside the app.

**Not yet:** first-run (someone new is sent to the website for its questions
for now), Journey, Movement, messages with Deepika, food, reports, reminders by
push notification, and Sign in with Apple.

## How it talks to the server

Through the website's own `/api` routes, on the same signed session cookie,
which the phone's networking keeps (`src/api.ts`). It never saves a whole
record: each change goes to `POST /api/member/ops`, and the server applies it
with the same functions the website uses (`lib/memberOps.ts`) and answers with
the record after it, already rolled forward to today. A few of the website's
pure modules are shared rather than copied (`metro.config.cjs`); the test
`tests/shared.test.ts` keeps anything else out.

The server it uses is `src/config.ts`: the live app today, and the product's
own domain once it is bought (`EXPO_PUBLIC_WEB_ORIGIN`).

## Running it

```bash
cd mobile
npm install
npm run typecheck
npm test
EXPO_PUBLIC_WEB_ORIGIN=http://localhost:3000 npx expo start   # against `npm run dev` at the root
```

A phone running a development build, or a cloud simulator, reaches the server
by address; `localhost` only means this computer.

## Builds, and the guard on them

`eas.json` has four profiles:

| Profile | What it makes | Signed? |
| --- | --- | --- |
| `simulator` | An iPhone Simulator build and an Android APK, for checking the app on a cloud device | No |
| `development` | A development build for a phone in hand | Yes, on iOS |
| `preview` | An internal build to share with testers | Yes, on iOS |
| `production` | The store builds, for TestFlight and Play internal testing | Yes |

The bundle ID and package name in `app.json` (`com.projectyouapp.member`) are
**not confirmed**: they follow the domain, and they are permanent once a store
has seen them. Until Eshan confirms them, `app.config.js` stops every profile
except `simulator`, which Apple never sees. Confirming them is one change:
write them into `app.json` and set `IDENTIFIERS_CONFIRMED` to true.

EAS builds from GitHub, so the Expo project `project-you` (account
`curiouscoderagent`, the same as FitRocks) has to exist and be connected to
this repository, with `mobile` as its base directory. Its project ID then goes
into `app.json` under `extra.eas.projectId`.

Store screenshots are taken on Eshan's own phone, never generated.
