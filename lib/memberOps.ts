/**
 * The changes a member makes to her own record, as plain functions.
 *
 * The website applies them in the browser (lib/store.tsx). The server applies
 * the very same functions to the stored document when the phone app sends a
 * change (app/api/member/ops). One definition, so the website and the phone
 * cannot drift apart (docs/decisions/ADR-002-native-apps.md).
 *
 * Nothing here reads the clock or makes up an id: "today", the time of day and
 * any new id are arguments, so the same change gives the same result wherever
 * it runs.
 */
import { isSampleMember, reconcileToday, startPlan } from "./dailyPlan";
import { withSessionLog } from "./workoutLog";
import type { PersistedState } from "./persist";
import type { CoachModule, EffortLevel, FoodEntry, Member, Message, PulseEntry, Report, WorkoutLog } from "./types";
import { mergeDays, type WearableDay, type WearableSource } from "./wearable";

/** The parts of app state these functions touch. The store's State has more. */
export type MemberState = Pick<
  PersistedState,
  "members" | "actions" | "pulses" | "workoutLogs" | "messages" | "reports" | "foodEntries"
>;

export interface PulseValues {
  energy: number;
  sleep: number;
  stress: number;
  symptoms: string[];
  note?: string;
  partial?: boolean;
}

export interface OnboardingAnswers {
  age: number;
  gender?: "woman" | "man" | "other";
  lifeStage: string;
  goals: string[];
  wontDo: string;
  constraints: string[];
  checkInPreference: "morning" | "evening";
  consent: { health: boolean; reports: boolean };
}

const firstName = (s: MemberState, memberId: string) =>
  s.members.find((m) => m.id === memberId)?.name.split(" ")[0] ?? "Member";

/**
 * One of today's actions, done at a size, or "not today", or — with `null` —
 * back to untouched, which is what Undo does.
 */
export function completeAction<T extends MemberState>(
  s: T,
  id: string,
  level: EffortLevel | "rest" | null,
  reason: string | undefined,
  today: string
): T {
  return {
    ...s,
    actions: s.actions.map((a) => {
      if (a.id !== id) return a;
      if (level === null) return { ...a, completed: null, skipReason: undefined };
      return {
        ...a,
        completed: level,
        skipReason: level === "rest" ? reason : undefined,
        provenance: { source: "member_manual", enteredBy: firstName(s, a.memberId), at: today },
      };
    }),
  };
}

/** Today's check-in. A second one the same day replaces the first. */
export function submitPulse<T extends MemberState>(
  s: T,
  memberId: string,
  v: PulseValues,
  byCoach: boolean | undefined,
  today: string,
  newId: string
): T {
  const existing = s.pulses.find((x) => x.memberId === memberId && x.dayOffset === 0);
  const entry: PulseEntry = {
    id: existing?.id ?? newId,
    memberId,
    dayOffset: 0,
    ...v,
    provenance: {
      source: byCoach ? "coach_on_behalf" : "member_manual",
      enteredBy: byCoach ? "Deepika" : firstName(s, memberId),
      at: today,
    },
  };
  return {
    ...s,
    pulses: existing ? s.pulses.map((x) => (x.id === existing.id ? entry : x)) : [entry, ...s.pulses],
  };
}

/** A session done. Saving the same session the same day again corrects it (lib/workoutLog.ts). */
export function logWorkout<T extends MemberState>(s: T, log: Omit<WorkoutLog, "id">, newId: string): T {
  return { ...s, workoutLogs: withSessionLog(s.workoutLogs, log, newId) };
}

/** Food logged, one entry or a typed meal's several; `ids` holds one per entry. */
export function addFoods<T extends MemberState>(
  s: T,
  entries: Omit<FoodEntry, "id" | "provenance">[],
  byCoach: boolean | undefined,
  today: string,
  ids: string[]
): T {
  const added = entries.map((e, i) => ({
    ...e,
    id: ids[i],
    provenance: {
      source: byCoach ? ("coach_on_behalf" as const) : ("member_manual" as const),
      enteredBy: byCoach ? "Deepika" : firstName(s, e.memberId),
      at: today,
    },
  }));
  return { ...s, foodEntries: [...added, ...s.foodEntries] };
}

export function removeFood<T extends MemberState>(s: T, id: string): T {
  return { ...s, foodEntries: s.foodEntries.filter((x) => x.id !== id) };
}

/** What a report says. Nothing here interprets it — see lib/types.ts. */
export function addReport<T extends MemberState>(s: T, r: Omit<Report, "id">, newId: string): T {
  return { ...s, reports: [{ ...r, id: newId }, ...s.reports] };
}

/**
 * A message. "just now", which callers pass as a placeholder, becomes the
 * time it was sent.
 *
 * On a member's own message, `read` means Deepika has answered it, and until
 * then the console raises it ("awaiting a reply", lib/radar.ts R06). So when
 * Deepika writes to her — words, not a plan update — the member's earlier
 * messages count as answered.
 */
export function sendMessage<T extends MemberState>(
  s: T,
  memberId: string,
  m: Omit<Message, "id" | "memberId">,
  time: string,
  newId: string
): T {
  const answers = m.from === "coach" && (m.kind === "text" || m.kind === "voice");
  const earlier = answers
    ? s.messages.map((x) => (x.memberId === memberId && x.from === "member" && !x.read ? { ...x, read: true } : x))
    : s.messages;
  return {
    ...s,
    messages: [{ ...m, time: m.time === "just now" ? time : m.time, id: newId, memberId }, ...earlier],
  };
}

/**
 * The member has seen what Deepika, or the app, sent her. Her own messages
 * are left as they are: marking those read too once hid a member's message
 * from Deepika the next time the member opened the Coach tab.
 */
export function markRead<T extends MemberState>(s: T, memberId: string): T {
  return {
    ...s,
    messages: s.messages.map((m) => (m.memberId === memberId && m.from !== "member" ? { ...m, read: true } : m)),
  };
}

/**
 * First run finished. Someone with no plan yet starts on the starter plan, so
 * her first Today has something on it. Skipped for anyone who already has
 * one — the demo member replaying onboarding must keep Deepika's plan — and
 * for the sample cohort, whose time is frozen.
 */
export function completeOnboarding<T extends MemberState>(
  s: T,
  memberId: string,
  d: OnboardingAnswers,
  today: string,
  modules: CoachModule[]
): T {
  const current = s.members.find((m) => m.id === memberId);
  if (!current) return s;
  let member: Member = {
    ...current,
    age: d.age,
    gender: d.gender ?? current.gender,
    lifeStage: d.lifeStage,
    goals: d.goals.filter(Boolean),
    wontDo: d.wontDo,
    constraints: d.constraints.filter(Boolean),
    checkInPreference: d.checkInPreference,
    consent: { ...d.consent, at: today },
    onboardedAt: today,
    anchorDate: current.anchorDate ?? today,
  };
  const hasPlan = Boolean(member.weekPlans?.length) || member.activeModuleIds.length > 0;
  let actions = s.actions;
  if (!hasPlan && !isSampleMember(member.id)) {
    member = startPlan(member, today);
    actions = [
      ...s.actions.filter((a) => a.memberId !== memberId),
      ...reconcileToday(
        s.actions.filter((a) => a.memberId === memberId),
        member,
        today,
        modules
      ),
    ];
  }
  return { ...s, members: s.members.map((m) => (m.id === memberId ? member : m)), actions };
}

/**
 * Days from Apple Health or Health Connect, sent by the phone (lib/wearable.ts).
 * They replace what is stored for the same dates; the first send records when
 * she connected it. `at` is the server's clock.
 */
export function setWearable<T extends MemberState>(
  s: T,
  memberId: string,
  source: WearableSource,
  days: WearableDay[],
  at: string
): T {
  return {
    ...s,
    members: s.members.map((member) => {
      if (member.id !== memberId) return member;
      const same = member.wearable?.source === source ? member.wearable : undefined;
      return {
        ...member,
        wearable: { source, connectedAt: same?.connectedAt ?? at, syncedAt: at, days: mergeDays(same?.days, days) },
      };
    }),
  };
}

/** She turned it off on the phone: what was kept from her watch goes, all of it. */
export function clearWearable<T extends MemberState>(s: T, memberId: string): T {
  return {
    ...s,
    members: s.members.map((member) => {
      if (member.id !== memberId || !member.wearable) return member;
      const { wearable: _gone, ...rest } = member;
      return rest as Member;
    }),
  };
}
