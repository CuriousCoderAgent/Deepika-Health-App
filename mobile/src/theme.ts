/**
 * The website's design tokens (tailwind.config.ts), for the phone. What each
 * colour means is written there; the short version is kept beside each one
 * here. No red anywhere: how a member says she feels is never an error.
 */
export const color = {
  ink: "#15232F",
  inkSoft: "#3D4F60",
  inkFaint: "#6B7A8A",
  line: "#E2E0DA",
  paper: "#F7F4EE",
  card: "#FFFFFF",
  sunk: "#EFEDE8",
  /** The three sizes of an action. The minimum is a full win, styled as one. */
  min: "#A8C2B4",
  minInk: "#4F7060",
  target: "#6E8F73",
  stretch: "#3F6B57",
  effortTint: "#E9F0EA",
  /** Deepika's voice. */
  marigold: "#D99A2B",
  marigoldDeep: "#A9741A",
  marigoldTint: "#FBF1DC",
  /** "Not today": a choice, not a failure. */
  rest: "#B9B6AE",
  restTint: "#F0EEE9",
  attention: "#B4674A",
  attentionTint: "#F8EDE8",
  calm: "#6E8FB0",
  calmTint: "#EAF0F6",
} as const;

/** Loaded in App.tsx; the keys are the names used below. */
export const font = {
  display: "Fraunces_500Medium",
  body: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
} as const;

/** 17 is the floor for body text: the audience is 38 to 50 (CLAUDE.md). */
export const size = { small: 14, body: 17, title: 20, display: 28 } as const;

/** Every tap target is at least this tall. */
export const TAP = 44;
