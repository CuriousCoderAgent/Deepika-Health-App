/**
 * The questions first-run asks, and the answers it offers: one list for the
 * website (app/onboarding) and the phone app (mobile/src/screens/FirstRun.tsx),
 * so the two always ask the same thing. Deepika's method may change these
 * (docs/NEXT-STEPS.md, section 1); change them here, once.
 */

/**
 * "Where you are right now" depends on who is answering.
 *
 * This step is required, and every option used to be a menstrual-cycle state —
 * which meant a man could create an account and then hit a screen he could not
 * truthfully answer or skip past. The practice is still built around women in
 * midlife and that set stays exactly as it was; the others are a genuine
 * question about life stage rather than a watered-down version of this one.
 */
export const LIFE_STAGES_WOMEN = [
  "My cycle is regular",
  "My cycle has become irregular",
  "I think I'm in perimenopause",
  "My periods have stopped",
  "I'm not sure",
];

export const LIFE_STAGES_GENERAL = [
  "I'm starting from scratch",
  "I used to be active and stopped",
  "I train, but something has changed",
  "I'm managing a health condition",
  "I'm not sure",
];

export const GENDERS = [
  { value: "woman", label: "Woman" },
  { value: "man", label: "Man" },
  { value: "other", label: "Prefer to self-describe or not say" },
] as const;

export type Gender = (typeof GENDERS)[number]["value"];

export const GOAL_SUGGESTIONS = [
  "Stop feeling wiped out by the afternoon",
  "Get my strength back",
  "Sleep through the night",
  "Build a habit that survives a bad week",
  "Understand what's happening to my body",
  "Feel like myself again",
];

export const CONSTRAINT_SUGGESTIONS = [
  "I travel often",
  "No gym — home only",
  "Evenings are unpredictable",
  "Vegetarian",
  "Early mornings don't work",
  "Long commute",
];
