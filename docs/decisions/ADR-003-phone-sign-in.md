# ADR-003: Google and Apple sign-in on the phone app

**Decided:** 12 December 2026, by Eshan ("Yes, that's important"), after he
found TestFlight build 2 had no Google button. **Extends:** ADR-002 (one
server, the website's session cookie on the phone).

## Why now

An account made with "Continue with Google" on the website has no password,
so its owner could not sign in to the phone app at all. Offering Google on an
iPhone app brings App Store guideline 4.8 with it: Sign in with Apple has to be
offered too. Both went in before the first App Store submission.

## What was decided

- **The session stays the website's.** Every way in ends in `startSession()`,
  the same signed cookie in the phone's own cookie store as a password sign-in.
  No bearer token and nothing another application could use to log in: the
  rule in `CLAUDE.md` ("There are two apps now") stands.
- **Google: the server's own flow, handed back with a code.** Google refuses
  embedded web views, and the system sign-in sheet keeps its own cookies, so
  a session started in the sheet would never reach the app. The app asks the
  server to start; the server returns a random key for the app to keep and an
  address carrying only the key's hash. The sheet runs the ordinary Google flow
  (every check in `app/api/auth/google/callback`), and at the end goes to
  `projectyou://auth` with a two-minute code naming the account and the key's
  hash. The app redeems the code with its key, and the session starts on that
  response. Another app claiming the `projectyou` scheme could see the code but
  not the key: it is PKCE with the server holding the verifier's hash.
- **Apple: native, checked against Apple's keys.** The server issues a nonce
  in a sealed ticket; the app passes it to Apple and sends back the identity
  token. Its signature is checked against Apple's published keys (it passed
  through the phone, unlike Google's token), with issuer, audience (the bundle
  ID), expiry and the nonce. The nonce is accepted as given or as its SHA-256.
- **The website's account rules, unchanged.** Accounts are matched by Google's
  or Apple's id, never by email. Signing in never creates an account; "Create
  your account" does. Deepika's Google address opens her console on the
  website, and the app says her console is on the website. Creating an account
  from the app is refused while a join code is set, since the app has no field
  for one.
- **Revoking Apple on delete** needs a Sign in with Apple key from Eshan's
  developer account (`APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, set in Vercel; never
  in chat or this repository). With it, the refresh token Apple issues at
  sign-in is kept and revoked when the account is deleted. Without it, signing
  in works and nothing is revoked, and the privacy page does not claim it is.
- **Not on the phone yet:** connecting Google or Apple to an existing account.
  That stays on the website (Your account) for Google. An existing member who
  signs up with Apple gets a second account, so the screen tells anyone with an
  account to sign in the way they already do.

## Where it lives

`lib/appSignIn.ts` (the seals, Apple's token, the client secret),
`app/api/auth/app/*` (methods, Google start and redeem, Apple),
`app/api/auth/google` (the sheet's GET start) and its callback (the hand-back),
`lib/db.ts` migration `account_apple`, and `mobile/src/screens/SignIn.tsx`.
Checked by `npm run test:logic` (seals, keys, Apple tokens, the client secret)
and `npm run test:e2e google` (G24–G26: the whole hand-back against the test
stand-in for Google).

## What it needed outside this repository

- `https://app.projectyoubydeepika.com/api/auth/google/callback` in the
  Google OAuth client's redirect addresses, because the app's server is the
  app domain.
- The Sign in with Apple capability on the App ID, which the next signed build
  from a computer adds (`ios.usesAppleSignIn` in `mobile/app.json`).
- A new build: `expo-apple-authentication` is native, so the version moved to
  1.0.1 and no update over the air reaches 1.0.0 builds with it.
