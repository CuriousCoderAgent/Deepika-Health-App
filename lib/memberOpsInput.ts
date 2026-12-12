/**
 * What the phone app may ask the server to change, checked before anything
 * is applied (app/api/member/ops). Everything here is untrusted input: types,
 * ranges and lengths are all enforced, and anything else is refused with a
 * reason a developer can act on. No member id is ever taken from the body —
 * the session decides whose record changes.
 */
import type { EffortLevel } from "./types";
import type { OnboardingAnswers, PulseValues } from "./memberOps";
import { cleanDays, type WearableDay, type WearableSource } from "./wearable";

export type MemberOp =
  | { op: "action"; id: string; level: EffortLevel | "rest" | null; reason?: string }
  | ({ op: "pulse" } & PulseValues)
  | { op: "message"; body: string }
  | { op: "read" }
  | {
      op: "workout";
      workoutId: string;
      /** 0 today, -1 yesterday: a session can be logged the day after, as on the website. */
      day: 0 | -1;
      completedLevel: EffortLevel;
      rpe: number;
      painFlag: boolean;
      feltLike?: string;
    }
  | { op: "onboarding"; answers: OnboardingAnswers }
  /** Daily totals from Apple Health or Health Connect (lib/wearable.ts). */
  | { op: "wearable"; source: WearableSource; days: WearableDay[] }
  /** Turned off on the phone: everything kept from the watch is removed. */
  | { op: "wearable-off" };

type Parsed = { ok: true; op: MemberOp } | { ok: false; error: string };

const LEVELS = ["minimum", "target", "stretch"] as const;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number, min = 0): v is string =>
  typeof v === "string" && v.trim().length >= min && v.length <= max;
const int = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const strings = (v: unknown, maxItems: number, maxLen: number): v is string[] =>
  Array.isArray(v) && v.length <= maxItems && v.every((x) => str(x, maxLen, 1));

export function parseMemberOp(body: unknown): Parsed {
  const no = (error: string): Parsed => ({ ok: false, error });
  if (!isObj(body)) return no("Expected a JSON object.");
  switch (body.op) {
    case "action": {
      const { id, level, reason } = body;
      if (!str(id, 120, 1)) return no("action: id is required.");
      if (!(level === null || level === "rest" || LEVELS.includes(level as EffortLevel)))
        return no("action: level must be minimum, target, stretch, rest or null.");
      if (reason !== undefined && !str(reason, 200)) return no("action: reason is at most 200 characters.");
      return { ok: true, op: { op: "action", id, level: level as EffortLevel | "rest" | null, reason } };
    }
    case "pulse": {
      const { energy, sleep, stress, symptoms, note, partial } = body;
      if (!int(energy, 1, 5) || !int(stress, 1, 5)) return no("pulse: energy and stress are whole numbers from 1 to 5.");
      // 0 is "not rated" — a one-tap mood (lib/types.ts).
      if (!int(sleep, 0, 5)) return no("pulse: sleep is a whole number from 0 (not rated) to 5.");
      if (!strings(symptoms, 12, 60)) return no("pulse: symptoms is a list of at most 12 short words.");
      if (note !== undefined && !str(note, 1000)) return no("pulse: note is at most 1000 characters.");
      if (partial !== undefined && typeof partial !== "boolean") return no("pulse: partial is true or false.");
      return { ok: true, op: { op: "pulse", energy, sleep, stress, symptoms, note: note || undefined, partial } };
    }
    case "message": {
      if (!str(body.body, 4000, 1)) return no("message: body is between 1 and 4000 characters.");
      return { ok: true, op: { op: "message", body: (body.body as string).trim() } };
    }
    case "read":
      return { ok: true, op: { op: "read" } };
    case "wearable": {
      if (body.source !== "apple_health" && body.source !== "health_connect")
        return no("wearable: source is apple_health or health_connect.");
      const cleaned = cleanDays(body.days);
      if (!cleaned.ok) return no(`wearable: ${cleaned.error}`);
      return { ok: true, op: { op: "wearable", source: body.source, days: cleaned.days } };
    }
    case "wearable-off":
      return { ok: true, op: { op: "wearable-off" } };
    case "workout": {
      const { workoutId, completedLevel, rpe, painFlag, feltLike, day = 0 } = body;
      if (!str(workoutId, 120, 1)) return no("workout: workoutId is required.");
      if (day !== 0 && day !== -1) return no("workout: day is 0 (today) or -1 (yesterday).");
      if (!LEVELS.includes(completedLevel as EffortLevel)) return no("workout: completedLevel is minimum, target or stretch.");
      if (!int(rpe, 1, 10)) return no("workout: rpe is a whole number from 1 to 10.");
      if (typeof painFlag !== "boolean") return no("workout: painFlag is true or false.");
      if (feltLike !== undefined && !str(feltLike, 200)) return no("workout: feltLike is at most 200 characters.");
      return {
        ok: true,
        op: { op: "workout", workoutId, day, completedLevel: completedLevel as EffortLevel, rpe, painFlag, feltLike },
      };
    }
    case "onboarding": {
      const a = body.answers;
      if (!isObj(a)) return no("onboarding: answers are required.");
      if (!int(a.age, 18, 99)) return no("onboarding: age is a whole number from 18 to 99.");
      if (a.gender !== undefined && !["woman", "man", "other"].includes(a.gender as string))
        return no("onboarding: gender is woman, man or other.");
      if (!str(a.lifeStage, 120, 1)) return no("onboarding: lifeStage is required.");
      // Every suggestion (lib/onboardingQuestions.ts) and one in her own words.
      if (!strings(a.goals, 10, 200)) return no("onboarding: goals is a list of at most 10.");
      if (!str(a.wontDo, 500)) return no("onboarding: wontDo is at most 500 characters.");
      if (!Array.isArray(a.constraints) || a.constraints.length > 10 || !a.constraints.every((c) => str(c, 200)))
        return no("onboarding: constraints is a list of at most 10.");
      if (a.checkInPreference !== "morning" && a.checkInPreference !== "evening")
        return no("onboarding: checkInPreference is morning or evening.");
      const c = a.consent;
      if (!isObj(c) || c.health !== true || typeof c.reports !== "boolean")
        return no("onboarding: consent to store what is logged is required.");
      return {
        ok: true,
        op: {
          op: "onboarding",
          answers: {
            age: a.age,
            gender: a.gender as OnboardingAnswers["gender"],
            lifeStage: a.lifeStage,
            goals: a.goals,
            wontDo: a.wontDo,
            constraints: a.constraints as string[],
            checkInPreference: a.checkInPreference,
            consent: { health: true, reports: c.reports },
          },
        },
      };
    }
    default:
      return no("Unknown op. Expected action, pulse, message, read, workout or onboarding.");
  }
}
