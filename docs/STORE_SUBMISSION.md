# App Store submission — Project You for iPhone

Written 12 December 2026 for the phone app in `mobile/`; brought up to date
the same day for the launch build, **version 1.0.1**, which adds Google and
Apple sign-in (ADR-003) and Apple Health (ADR-001). Build 3 is not submitted:
the next signed 1.0.1 build is the one that goes to review.
Everything here has to be true of **that build**, not of the website: Apple's
reviewer compares the listing with the app in their hand (guideline 2.3.1).
When the phone app gains a screen, the listing, the privacy answers and
`ios.privacyManifests` in `mobile/app.json` change with it.

Google Play comes after the iPhone; `docs/PLAY-LISTING.md` has its answers,
which describe the website's fuller feature set and need the same trimming to
the phone app before they are used.

**Who does what.** Eshan makes every payment, types every password and says
yes before anything goes to Apple for review (`docs/decisions/ADR-002-native-apps.md`).
Store screenshots come from a real phone, never generated or captured by
Claude. Reviewer sign-in details go into App Store Connect only, never into
this repository or a chat.

---

## 1. Order of work

| # | Step | Who | State |
| --- | --- | --- | --- |
| 1 | Expo project `@curiouscoderagent/project-you`, its ID in `app.json` (`expo.extra.eas.projectId`), GitHub connected with base directory `mobile` | Eshan (his PC's Claude) | In progress 12 Dec |
| 2 | Bundle ID `com.projectyoubydeepika.app` registered on developer.apple.com (team `QVZT4CXR8L`) | Eshan | In progress 12 Dec |
| 3 | App Store Connect record: iOS, "Project You by Deepika", English (U.K.), SKU `project-you-ios`; its Apple ID into `eas.json` as `submit.production.ios.ascAppId` | Eshan | In progress 12 Dec |
| 4 | First signed build from a computer: `npx eas-cli build --platform ios --profile production --auto-submit`, signing in to Apple once, reusing the team's distribution certificate and App Store Connect API key | Eshan (his PC's Claude) | In progress 12 Dec |
| 4a | Google and Apple sign-in on the phone (ADR-003), version 1.0.1. Needs: the app domain's Google callback in the OAuth client; a signed build from a computer, which adds the Sign in with Apple capability; and, for revoking Apple on delete, a Sign in with Apple key in Vercel (`APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`) | Claude (done 12 Dec), then Eshan | Code done; waiting on Eshan |
| 4b | Apple Health in the launch build (ADR-001), still 1.0.1. Needs a signed build from a computer, which adds the HealthKit capability to the App ID (`com.apple.developer.healthkit` is in `app.json`); then the description, review notes and TestFlight text below | Claude (done 12 Dec), then Eshan | Code done; waiting on the signed build |
| 5 | TestFlight, internal: Eshan and Deepika install and use it for a day | Eshan, Deepika | Build 2 (1.0.0) installed 12 Dec |
| 6 | Reviewer account made and readied (section 5) | Eshan | — |
| 7 | TestFlight, external: a "Pilot" group with a public link for the twenty members, after Apple's beta review | Claude prepares, Eshan says yes | — |
| 8 | Screenshots from a real iPhone (section 4) | Eshan | — |
| 9 | Listing, privacy answers, age rating filled in (sections 2, 3, 6) | Claude drafts, Eshan's PC fills in | — |
| 10 | Submit for review, released by hand after approval | Eshan says yes | — |

After step 4 every later build, TestFlight upload and submission can run from
a cloud session (Expo's build service, triggered from GitHub).

---

## 2. App Store Connect → App Information

- **Name** (30 max): `Project You by Deepika` (22). Apps called "Project You"
  are already on the App Store; the name under the icon stays "Project You".
- **Subtitle** (30 max): `One-to-one health coaching` (26).
- **Bundle ID:** `com.projectyoubydeepika.app`. **SKU:** `project-you-ios`.
- **Primary language:** English (U.K.): the copy spells "programme".
- **Category:** Health & Fitness. No secondary category.
- **Content rights:** the app shows no third-party content.
- **Age rating:** answer every content question "None" (no violence, sexual
  content, profanity, drugs, gambling, horror, contests, or unrestricted web
  access). Say yes where asked about messaging or communication between users:
  a member writes to her coach inside the app. Say yes to health or wellness
  topics if asked, and no to medical treatment information: the app gives
  none. The app is for adults (the privacy policy and sign-up say 18 and
  over), so choose 18+ if App Store Connect offers a higher rating than the
  answers produce.

## 3. Version 1.0 → the listing

**Promotional text** (170 max, 125 used):

> A simple plan for today in three sizes, a one-tap check-in, and messages with Deepika, a health coach who reads what you log.

**Description** (4000 max, about 2,200 used). Only what the iPhone app does
today; the website does more, and none of that is claimed here:

```
Project You is a health-coaching app built around a real coach. Deepika, a health coach and personal trainer, reads what you log and talks with you about it. The app keeps the plan you agree with her in one calm place on your phone.

It is made for the middle decades of life, when your body, your sleep and your time all change at once.

WHAT IT DOES
- Sign in with Apple, Google, or a username and password.
- A few questions when you start, so your first plan fits your life: what you want, what you won't do, and when a check-in suits you.
- Today: a short list of what's planned. Every action comes in three sizes, Minimum, Target and Stretch, and doing the minimum counts in full. "Not today" is always an option, and nothing resets.
- A one-tap check-in on how you're feeling.
- Log a session with how hard it felt, and say if something hurt so Deepika sees it first.
- Messages with Deepika, your questions for the next session, and the recap of the last one.

WORKS WITH APPLE HEALTH (OPTIONAL)
- If you choose to connect it, Project You reads your sleep, resting heart rate, heart rate variability, steps and workouts from Apple Health.
- Why: so you and Deepika can see, in plain words, how your week compares with your own usual. There are no scores to chase.
- It only reads. Project You never writes anything to Apple Health.
- What it reads is seen only by you and Deepika, and is never used for advertising or sold. Turn it off at any time on the You screen, and the copy the app kept is deleted.

YOUR DATA
- Only what you enter, and what you choose to share from Apple Health, is stored, and only because the coaching needs it.
- Deepika can see it. No other member can. There are no public profiles, feeds or leaderboards.
- No ads, no selling your data, and no analytics trackers.
- Delete your account and everything in it at any time, from inside the app.

COACHING, NOT MEDICAL CARE
Project You does not diagnose anything, does not interpret test results and does not replace your doctor. If something about your health worries you, please see one.

You do not need a smartwatch or any other device: everything in the app works without Apple Health.
```

Left out on purpose, as on Play: any claim of AI (there is none), any health
outcome ("lose weight", "balance hormones"), ratings or testimonials, and any
price.

**Apple Health is named in full** in the description, on the screens and in
the permission text, with what is read, why, and that nothing is written back
(guideline 2.5.1; FitRocks 1.0 was turned down for leaving this unclear). The
Apple Health name is used as Apple's guidelines allow ("Works with Apple
Health"); Apple's own Health icon is not used anywhere.

**Keywords** (100 max, 98 used, commas without spaces):

```
health coach,women,strength,perimenopause,postpartum,habits,wellness,check-in,energy,sleep,fitness
```

**URLs**

| Field | Address |
| --- | --- |
| Support URL | https://projectyoubydeepika.com (support@projectyoubydeepika.com is in the footer) |
| Marketing URL | https://projectyoubydeepika.com |
| Privacy Policy URL | https://app.projectyoubydeepika.com/privacy |

The privacy policy and `/delete-account` show the support address since
`SUPPORT_EMAIL` was set on the app's Vercel project on 12 December.

**Copyright:** `2026 Eshan Gupta`, the seller on the developer account.

**Price:** free. **In-app purchases:** none. Coaching is arranged with Deepika
outside the app; the app sells nothing, so guideline 3.1 does not apply.

**Availability: every country except the 27 EU member states** (decided by
Eshan, 12 December 2026). Some of Deepika's first members are friends abroad,
and availability follows the country of a person's Apple account, not where
they are, so India only would have shut them out.

- **Why not the EU yet.** Listing an app there means declaring trader status
  under the Digital Services Act. Apple leaves the assessment to the developer;
  the test is acting for a trade, business or profession, not only revenue,
  and this free app serves a paid coaching practice. A trader's address, phone
  and email are shown on the listing, and the developer account is in Eshan's
  own name. Friends in the EU use TestFlight or the website. To add the EU
  later: declare trader status with a business address and phone (not a home
  one) and support@projectyoubydeepika.com, then tick the EU countries. That is
  a setting, not a new review. Trader status can be set per app.
- **The UK is not in the EU** and is included.
- **Known limit outside India.** The app's "today" is India time
  (`lib/calendar.ts`), so for someone abroad the day turns over at Indian
  midnight. Accepted for the first friends; fixing it is in
  `docs/NEXT-STEPS.md`. Not something App Review tests.
- **Health-data laws.** Offering the app in the US brings state consumer
  health-data laws (Washington's My Health My Data Act among them), and the UK
  GDPR applies to UK users. The privacy policy is written for India's DPDP Act;
  adding what those laws expect is in `docs/NEXT-STEPS.md`, for a lawyer to
  check before members are recruited there.

**What's new in this version:** `First release.` (1.0.1 is the first version
submitted; nothing earlier was released.)

## 4. Screenshots

Apple requires one set for the largest iPhones: **6.9-inch (1320 × 2868 or
1290 × 2796)**, or 6.5-inch (1284 × 2778 or 1242 × 2688); smaller iPhones
reuse it. A 6.1-inch iPhone's screenshots (1179 × 2556) are not accepted as
that set as they are.

**Eshan's phone is an iPhone 14 Pro** (1179 × 2556). Its screen is the same
shape as the 1290 × 2796 size to within 0.02% (0.46127 against 0.46137), so
his screenshots are scaled up by 9.4% to exactly 1290 × 2796: nothing
cropped, nothing added, nothing drawn. They stay photographs of the real app
on his phone; only their size changes.

Three to five, from the TestFlight build on a real phone, signed in as the
reviewer account (section 5), never a real member's:

1. Today, with actions and the check-in.
2. An action's three sizes.
3. Logging a session: how hard it felt.
4. Coach, with a message from Deepika.
5. You: help, privacy and deleting the account (optional).
6. Today's "Your week · from Apple Health" card (optional): only from the
   reviewer account with Apple Health connected on Eshan's phone, and only if
   he is content for his own week's numbers to be on the listing.

No names other than the reviewer account's, and nothing that reads as
Deepika's words unless she wrote them.

## 5. App Review Information

**Sign-in required:** yes. A dedicated member account, made for Apple and used
for nothing else:

1. On the TestFlight build, create an account (for example username
   `appreview`), with a password used nowhere else.
2. Go through the first-run questions, so Today has a plan.
3. Ask Deepika to send it one message from her console, so the Coach tab is
   not empty.
4. Type the username and password into App Store Connect's review form. They
   are not written here or sent in a chat.

Never Deepika's own sign-in: her console holds every member's records. Delete
the reviewer account after approval and make a fresh one for the next review.

**Notes for the reviewer:**

```
Project You is a coaching app for the members of one health coach, Deepika. Sign in with the account above; anyone can also create an account from the first screen, with Sign in with Apple, Google, or a username and password.

Things to try: Today (mark an action done in any of its three sizes, or "Not today"; the check-in at the top), log a session and say how hard it felt, and the Coach tab, where messages go to Deepika, a real person who reads them. Messages you send from this account reach her; she knows this account belongs to App Review.

Account deletion: You > Delete my account. It removes the account and everything in it immediately.

Apple Health (optional, read-only): on Today, the "Works with Apple Health" card > Connect Apple Health; or You > Apple Health > Connect Apple Health. The app first says what it reads and why, then iOS asks for permission to read sleep, resting heart rate, heart rate variability, steps and workouts. Once connected, Today shows "Your week · from Apple Health": plain-language lines comparing this week with the person's own usual, with no scores. Tap it to see the last 14 days. On a device with no Health data the card says that nothing has come through from Apple Health yet. The app only reads: it never writes to Apple Health, and everything works without it. You > Apple Health > Turn off Apple Health stops reading and deletes the copy the app kept. Health data is shown only to the member and her coach, is never used for advertising, and is not stored in iCloud.

The app does not diagnose, interpret test results or give medical advice; it says so on the You screen. It uses no location, camera or microphone, and has no purchases.
```

**Contact information:** Eshan's name, phone and email, typed into App Store
Connect. Not recorded here.

## 6. App Privacy (the "nutrition label")

Answers for the 1.0 phone app. They match `ios.privacyManifests` in
`mobile/app.json`; change both together.

- **Do you or your third-party partners collect data from this app?** Yes.
- **Tracking:** no. Nothing is used to track anyone across other companies'
  apps or websites, and there are no ad or analytics SDKs.

| Apple's data type | What it is here | Linked to the user | Used for |
| --- | --- | --- | --- |
| Contact Info → Name | The name on the account | Yes | App Functionality |
| Contact Info → Email Address | Only with Sign in with Apple or Google: the address Apple passes on (often a private relay address) or the Google account's address | Yes | App Functionality |
| Identifiers → User ID | The username | Yes | App Functionality |
| Health & Fitness → Health | How she's feeling (the check-in), pain flagged on a session, where she is in life (for women, where her cycle is) from the first-run questions; and, only if she connects Apple Health, one total a day of sleep, resting heart rate and heart rate variability | Yes | App Functionality |
| Health & Fitness → Fitness | Actions done, sessions logged and how hard they felt; and, only with Apple Health connected, steps and workouts a day | Yes | App Functionality |
| Sensitive Info | Life stage can include pregnancy or after a baby | Yes | App Functionality |
| User Content → Emails or Text Messages | Messages with Deepika | Yes | App Functionality |
| User Content → Other User Content | What she adds about a session, questions for the next session | Yes | App Functionality |

**Apple Health adds no new type** (Eshan, 12 Dec): what it reads is Health
and Fitness, both already declared, for the same purpose. The two rows above
say so in their wording only.

**Not collected:** location, contacts, photos or videos, audio, browsing or search history,
purchases, financial information, usage data, and diagnostics (there is no
analytics or crash reporting).

The privacy policy (`app/privacy/page.tsx`) says the same in words. If the
two ever disagree, the policy is fixed first, then these answers.

## 7. Export compliance

`ITSAppUsesNonExemptEncryption` is `false` in `mobile/app.json`: the app uses
only the encryption built into iOS (HTTPS). App Store Connect then asks
nothing more.

## 8. TestFlight

**Test information** (clears App Store Connect's "Add Test Information"):

- **Beta app description:** "Project You for iPhone: today's plan, the
  check-in, logging a session, messages with Deepika, and, if you choose,
  your sleep, steps and workouts from Apple Health (read only, never written
  back). The website keeps everything else for now: Journey, Movement, food,
  reports and the weekly reflection."
- **Feedback email:** support@projectyoubydeepika.com.
- **What to test:** "Sign in with the account you already use on the website.
  Use Today and Coach as you normally would. If you wear an Apple Watch or
  carry your iPhone, try connecting Apple Health from Today or You, and check
  that the lines read true to your week. Tell us anything that is wrong, slow
  or confusing."
- **Sign-in for Beta App Review:** the reviewer account from section 5.

**Groups.** Internal: Eshan and Deepika (App Store Connect users on the
team). External: "Pilot", for the twenty members, with a public link. The
first external build goes through Beta App Review, usually within a day;
later builds of the same version usually do not.

## 9. Not in 1.0, and what each changes here

| Coming | What it changes in this file |
| --- | --- |
| Push reminders | Identifiers → Device ID (the push address), Push Notifications capability, a line in the description |
| Journey, Movement, food, reports, reflection on the phone | The description, Health & Fitness rows, screenshots |
| Connecting Google or Apple to an existing account from the phone | Nothing here; it is on the website for Google today (ADR-003) |
