/**
 * What Today shows, worked out from a member's record. Pure, so the tests can
 * hold it to the same rules as the website.
 */
import { MOODS, moodOf } from "../../lib/dayView";
import type { DailyAction, EffortLevel, MemberDoc } from "./types";

export { MOODS, moodOf };

/**
 * The website's words for the hour (partOfDay in app/member/page.tsx), from
 * the clock in her hand: the one thing that is not India time, because she is
 * the one reading it.
 */
export function greetingWord(hour: number): string {
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export const firstName = (doc: MemberDoc) => doc.member.name.trim().split(/\s+/)[0] || "there";

export const todaysActions = (doc: MemberDoc): DailyAction[] =>
  doc.actions.filter((a) => a.memberId === doc.member.id && a.dayOffset === 0);

export const todaysPulse = (doc: MemberDoc) =>
  doc.pulses.find((p) => p.memberId === doc.member.id && p.dayOffset === 0) ?? null;

/** Done at any size counts; "not today" does not, and is not held against her either. */
export const doneCount = (actions: DailyAction[]) =>
  actions.filter((a) => a.completed === "minimum" || a.completed === "target" || a.completed === "stretch").length;

export const isSession = (a: DailyAction) => Boolean(a.workoutId);

export const LEVELS: EffortLevel[] = ["minimum", "target", "stretch"];
export const levelName: Record<EffortLevel, string> = { minimum: "Minimum", target: "Target", stretch: "Stretch" };

/** The line under an action's title on Today, as on the website. */
export function actionLine(a: DailyAction): string {
  if (a.completed === "rest") return "Not today";
  if (a.completed) return `Done · ${levelName[a.completed]}: ${a[a.completed].label}`;
  if (isSession(a)) return `Minimum ${a.minimum.minutes} min · Target ${a.target.minutes} min`;
  return `Minimum: ${a.minimum.label}`;
}

/** Unread words from Deepika: her own messages are hers to have read, not the member's. */
export const unreadFromDeepika = (doc: MemberDoc) =>
  doc.messages.filter((m) => m.memberId === doc.member.id && m.from !== "member" && !m.read).length;
