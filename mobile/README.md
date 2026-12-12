# Project You — the phone app

The members' app for the App Store and Google Play: one Expo (React Native)
project, built in the cloud with EAS, the way FitRocks Friends was. Deepika's
console stays on the website. Why, and the order of work:
`docs/decisions/ADR-002-native-apps.md`.

## What is in it (11 December 2026)

- **Sign in, or create an account**, on the same accounts as the website:
  with Sign in with Apple, Continue with Google, or a username and password
  (ADR-003). Google opens the server's own flow in the system's sign-in sheet
  and hands back a code only this app can redeem; Apple is native, checked by
  the server against Apple's keys.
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
- **Apple Health on an iPhone, Health Connect on Android** (ADR-001, 12
  December 2026): optional and read-only. With her say-so it reads sleep,
  resting heart rate, heart-rate variability, steps and workouts, keeps one
  total a day for four weeks, and sends that to her record. Today shows "Your
  week · from Apple Health" in plain lines against her own usual, never a
  score; tapping it opens her fortnight. Deepika sees the same lines on the
  member page. The rules are `lib/wearable.ts`, shared with the server;
  reading the phone's store is `src/healthStore.ts` (with a web stub, so the
  web export still runs); consent, syncing and turning it off are
  `src/health.ts`; the screens are `src/screens/Health.tsx`. It reads when the
  app opens or comes back to the front, at most every half hour, and never in
  the background. Apple Health is named on every screen that uses it, with
  what is read and that nothing is written back:
  `tests/apple-health-labels.test.ts` holds that in place.
- **You**: sign out, help by email (support@projectyoubydeepika.com), the
  privacy policy, and deleting the account and everything in it, which both
  stores require inside the app.

**Not yet:** Journey, Movement, Insights, food, reports, the weekly reflection,
reminders by push notification, and connecting Google or Apple to an existing
account (that stays on the website).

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

**The build image is pinned** to `macos-tahoe-26.5-xcode-26.6` for iOS, the
image of FitRocks' accepted builds. The first simulator build used "latest"
(Xcode 27.1) and crashed at launch on iOS 27: an app linked against the iOS 27
SDK must adopt the UIScene lifecycle, which this Expo SDK's app does not yet.
"default" is no answer either: for builds started from GitHub it means an old
Xcode 15.4 image. Move the image only with an Expo SDK that supports it, and
check the new build opens on the newest iOS before it goes to a store.

## Updates over the air

The app has `expo-updates` (12 December 2026), so after the first store build
a change to the JavaScript reaches phones in minutes, the way FitRocks works:
`eas update --channel production --message "…"`, then reopening the app.
`runtimeVersion` follows `expo.version`, so an update only reaches builds of
the same version. **Bump `expo.version` for every native change** (a new
native package, an `app.json` change that alters the native project, an SDK
upgrade) and make a new store build; an update carrying native changes to an
old build can crash it. Each build profile has its channel in `eas.json`.

**One exception, on purpose.** The health modules went in under 1.0.1
without a bump, because build 3 (1.0.1 without them) is never released: the
next 1.0.1 build replaces it. Until that build is on TestFlight, send no
update to 1.0.1 (`docs/NEXT-STEPS.md`, section 4).

Store screenshots are taken on Eshan's own phone, never generated.

The App Store listing, privacy answers, age rating, reviewer account and
TestFlight details are in `docs/STORE_SUBMISSION.md`; they describe this app,
so they change when it does, and so does `ios.privacyManifests` in `app.json`.
