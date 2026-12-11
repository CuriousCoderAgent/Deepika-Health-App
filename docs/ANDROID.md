# Bharosa on Google Play

> **Superseded on 11 December 2026.** The web wrapper described here was
> retired, and `android/twa-manifest.json` and its build with it. The app,
> now called Project You, goes to Google Play and the App Store as a native
> app instead (`docs/decisions/ADR-002-native-apps.md`). This page is kept for
> what it says about Play's own rules, the closed test above all, which still
> apply.

The Android app is a **Trusted Web Activity**: a thin native shell around the
same site that runs on the web. The consequence worth understanding before
anything else is that **a Vercel deploy updates the Android app too**. Copy
fixes, bug fixes and new screens reach people without a store review. Only
things baked into the shell — the app name, the icon, the package, the host it
points at — need a new bundle uploaded.

---

## The one-time decisions

Two values are effectively permanent. Get them right before the first upload.

**Package name — `in.bharosa.app`, for now.** Cannot be changed after
publishing, ever. A different package is a different app, with its own
listing, its own reviews and its own install base. It carries the working
name, so it changes in the one-pass rename (`CLAUDE.md`), and nothing goes to
Play before that, not even a test. On 11 December 2026 another app, not built
from this repository, was seen calling itself "Bharosa Wellness", so this one
cannot go out as Bharosa at all. The address that vouches for the app
(`/.well-known/assetlinks.json`, `lib/assetLinks.ts`) reads the package from
the same file the bundle is built from, so the rename changes it in one place.

**Host — `deepika-health-app.vercel.app`.** This is the domain the app opens
and the domain that has to vouch for it. It *can* change later, but doing so
needs a new bundle, a new upload and a review, so it is worth deciding now
whether the app should live on a real domain (`bharosa.app`, say) instead of a
Vercel subdomain. Moving is much cheaper before launch than after.

Both live in `android/twa-manifest.json`.

---

## Building a bundle

GitHub → **Actions** → **Android build** → **Run workflow**.

Optionally set a version name (`1.0.1`) and version code (a whole number,
higher than the last upload — Play rejects a bundle whose code is not greater
than the previous one). Leave them blank to use what is in the manifest.

The job produces `app-release-bundle.aab` as a downloadable artifact.

Checked 11 December 2026: the current Bubblewrap (1.28.1) builds for Android
16, API level 36, which Play has required of new apps since 31 August 2026.
The workflow installs the newest Bubblewrap on every run, so if Play ever
refuses a bundle over its target level, that is the first thing to look at.

It runs in CI rather than on a laptop because GitHub's runners already carry
the Android SDK, and because a release build should be reproducible from a
commit rather than from whatever happens to be installed on one machine.

### Signing

Before the first real upload, generate an upload key **on your own machine**
and keep it somewhere safe. Nothing in it depends on the product's name, so it
can be made before the name is chosen:

```bash
keytool -genkeypair -v \
  -keystore bharosa-upload.keystore \
  -alias bharosa \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=Bharosa, O=Bharosa, C=IN"
```

Then add three repository secrets (**Settings → Secrets and variables →
Actions**):

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 bharosa-upload.keystore` |
| `ANDROID_KEYSTORE_PASSWORD` | the store password you chose |
| `ANDROID_KEY_PASSWORD` | the key password you chose |

Without those secrets the workflow still runs and still produces a bundle,
signed with a throwaway key generated inside the job. That is deliberate: it
proves the pipeline works before anyone has to hand it a real key. The
artifact is named `UNSIGNED-PIPELINE-TEST` so it cannot be mistaken for
something uploadable.

**Turn on Play App Signing** in the Play Console (it is the default). Google
then holds the real signing key and yours is only an *upload* key — which
means losing it is a support ticket rather than the end of the app.

---

## Play Console setup

### 1. Create the app

Under the chosen name, category **Health & Fitness**, free. The listing shows
the Play account's developer name beside the app's, so publish from an account
whose name suits Deepika's practice.

### 2. Upload the bundle

Internal testing is the sensible first track: it reaches testers in minutes
rather than days, and it produces the signing fingerprint you need for the
next step.

### 3. Wire up Digital Asset Links

Without this the app runs but keeps a URL bar pinned across the top — the
giveaway that a "Play Store app" is a wrapped website.

Play Console → **Test and release** → **Setup** → **App signing** → copy the
**SHA-256 certificate fingerprint** under *App signing key certificate*.

> Not the upload key certificate. Confusing those two is the usual reason the
> URL bar never disappears.

Add it in Vercel as `ANDROID_CERT_SHA256` (Production, Preview, Development)
and redeploy. Confirm at
`https://deepika-health-app.vercel.app/.well-known/assetlinks.json` — it should
list the fingerprint rather than returning `[]`.

The package name in it comes from `android/twa-manifest.json`, so there is
nothing else to set.

### 4. The forms that will hold you up

**Privacy policy URL** — `https://deepika-health-app.vercel.app/privacy`.
Mandatory.

**Account deletion URL** — `https://deepika-health-app.vercel.app/delete-account`.
Mandatory for any app offering account creation, and checked by reviewers.

**Data safety, the health apps declaration, content rating and app access**
are answered question by question in `docs/PLAY-LISTING.md` → *App content*.
Data safety above all is compared against what the app does, so when a feature
changes, the answers change with it.

### 5. From a closed test to production

A personal Play account made after 13 November 2023 cannot publish straight to
production. It first runs a **closed test with at least 12 testers, opted in
for 14 days in a row**, then applies for production access from the Play
Console dashboard. Google usually answers within a week, and the production
release is reviewed after that. Organization accounts are exempt. Google's
page: https://support.google.com/googleplay/android-developer/answer/14151465

The pilot is that test. Pilot members with Android phones give Deepika the
Google address their phone's Play Store uses; it goes into the closed test's
list of testers in Play Console, never into this repository, and each of them
opens the opt-in link and installs. Members on iPhones are not testers: they
use the web app from the Home Screen. If fewer than twelve are on Android,
friends or family with Android phones make up the number, and they have to
stay opted in for all fourteen days.

---

## Releasing an update

Only needed when the shell changes — name, icon, package, host, or the
Android-side settings. Everything else ships with a Vercel deploy.

1. Edit `android/twa-manifest.json` if the shell itself changed.
2. Run the workflow with a **higher version code**.
3. Upload the new bundle to a track.

---

## Known gaps

**The name is not final.** The package ID (`in.bharosa.app`) is permanent from
the first install, so nothing should be uploaded to Play — not even to internal
testing, if a tester will install it — until the name is chosen. See `CLAUDE.md`.

**Google needs a login to review the app.** Play Console → *App content* → *App
access* asks for credentials, because the app is behind a sign-in. Create an
ordinary member account for this (sign up normally, with the join code if one is
set) and give those details there. It will appear in Deepika's console like any
other member; name it so she knows it is the reviewer. Never give Google
Deepika's own sign-in: her console holds every member's records.

**Two store graphics wait for the name.** The phone screenshots are made
(`android/store/`, four at 1080 × 1920, from the fictional sample member, with
no name in them). The 512 × 512 icon and the 1024 × 500 feature graphic show
the name or its mark, so they come after it. Copy to start from is in
`docs/PLAY-LISTING.md`.

**Password recovery is coach-mediated.** There is no email service, so Deepika
sets a temporary password from the member's page. That is fine for a coached
cohort and not for people who find the app on their own.

**Support address.** With `SUPPORT_EMAIL` unset, the privacy and deletion pages
tell people to contact Deepika directly rather than showing an address. Set it
before submitting: Play expects a developer contact email, and reviewers click
the links.
