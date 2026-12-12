/**
 * The website's own types, shared rather than copied (../lib/types.ts), and
 * the shape of a member's record as the server sends it (lib/persist.ts).
 */
import type {
  DailyAction,
  EffortLevel,
  FoodEntry,
  Member,
  Message,
  PulseEntry,
  Report,
  Session,
  WorkoutLog,
} from "../../lib/types";
import type { WearableDay, WearableSource } from "../../lib/wearable";

export type { DailyAction, EffortLevel, Member, Message, PulseEntry, Session };

export interface MemberDoc {
  member: Member;
  actions: DailyAction[];
  pulses: PulseEntry[];
  workoutLogs: WorkoutLog[];
  messages: Message[];
  sessions: Session[];
  reports: Report[];
  foodEntries: FoodEntry[];
}

/** One change the app asks the server to make (lib/memberOpsInput.ts). */
export type Change =
  | { op: "wearable"; source: WearableSource; days: WearableDay[] }
  | { op: "wearable-off" }
  | { op: "action"; id: string; level: EffortLevel | "rest" | null; reason?: string }
  | { op: "pulse"; energy: number; sleep: number; stress: number; symptoms: string[]; note?: string; partial?: boolean }
  | { op: "message"; body: string }
  | { op: "read" }
  | {
      op: "workout";
      workoutId: string;
      day?: 0 | -1;
      completedLevel: EffortLevel;
      rpe: number;
      painFlag: boolean;
      feltLike?: string;
    }
  | {
      op: "onboarding";
      answers: {
        age: number;
        gender?: "woman" | "man" | "other";
        lifeStage: string;
        goals: string[];
        wontDo: string;
        constraints: string[];
        checkInPreference: "morning" | "evening";
        consent: { health: true; reports: boolean };
      };
    };
