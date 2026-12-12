# Project You — the phone app

The members' app for the App Store and Google Play: one Expo (React Native)
project, built in the cloud with EAS, the way FitRocks Friends was. Deepika's
console stays on the website. Why, and the order of work:
`docs/decisions/ADR-002-native-apps.md`.

## What is in it (11 December 2026)

- **Sign in, or create an account**, on the same accounts as the website.
- **First-run**: the website's six questions, in the same words and with the
  same answers on offer (`lib/onboardingQuestions.ts`, shared by both). Its
  answers build the opening plan on the server, exactly as on the website.
- **Today**: the one-tap check-in, today's actions in their three sizes, "Not
  today", Undo, and a session logged with how hard it felt and whether
  something hurt.
- **Coach**: the conversation with Deepika, oldest first (`lib/thread.ts`,
  shared with the website), her next session and the last one's recap.
  Writing to her saves the message unread, so it reaches her Radar; opening
  the tab marks what she sent as read, and a marigold dot on the tab says
  something from her is waiting.
- **You**: sign out, help by email (support@projectyoubydeepika.com), the
  privacy policy, and deleting the account and everything in it, which both
  stores require inside the app.

**Not yet:** Journey, Movement, Insights, food, reports, the weekly reflection,
reminders by push notification, and Sign in with Apple.

## How it talks to the server

Through the website's own `/api` routes, on the same signed session cookie,
which the phone's networking keeps (`src/api.ts`). It never saves a whole
record: each change goes to `POST /api/member/ops`, and the server applies it
with the same functions the website uses (`lib/memberOps.ts`) and answers with
the record after it, already rolled forward to today. A few of the website's
pure modules are shared rather than copied (`metro.config.cjs`); the test
`tests/shared.test.ts` keeps anything else out.

The server it uses is `src/config.ts`: `https://app.projectyoubydeepika.com`,
the product's own domain, since 12 December 2026 (`EXPO_PUBLIC_WEB_ORIGIN`
moves it for development).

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

The bundle ID and package name, `com.projectyoubydeepika.app` on both stores,
were settled on 11 December 2026 and are permanent once a store has seen them.
`app.config.js` holds a guard that, switched back on, stops every profile but
`simulator`; it is off now that they are settled.

EAS builds from GitHub, so the Expo project `project-you` (account
`curiouscoderagent`, the same as FitRocks) has to exist and be connected to
this repository, with `mobile` as its base directory. Its project ID then goes
into `app.json` under `extra.eas.projectId`.

Store screenshots are taken on Eshan's own phone, never generated.

The App Store listing, privacy answers, age rating, reviewer account and
TestFlight details are in `docs/STORE_SUBMISSION.md`; they describe this app,
so they change when it does, and so does `ios.privacyManifests` in `app.json`.
