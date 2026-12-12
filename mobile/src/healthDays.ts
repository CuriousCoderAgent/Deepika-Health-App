/**
 * Raw samples from Apple Health or Health Connect, summed into one row per day
 * (lib/wearable.ts's WearableDay). Pure, so tests/healthDays.test.ts runs it
 * without a phone. Days are the phone's own calendar days: sleep belongs to
 * the day she woke up, a workout to the day it started.
 */
import { localDay, type WearableDay } from "../../lib/wearable";

export type Interval = { start: Date; end: Date };
export type Reading = { at: Date; value: number };
export type Workout = { start: Date; seconds: number };
export type DayTotal = { date: string; value: number };

const valid = (d: Date) => d instanceof Date && Number.isFinite(d.getTime());

/** Minutes asleep per wake-up day, with overlapping samples counted once. */
export function sleepByDay(intervals: Interval[]): DayTotal[] {
  const grouped = new Map<string, Interval[]>();
  for (const i of intervals) {
    if (!valid(i.start) || !valid(i.end) || i.end <= i.start) continue;
    const day = localDay(i.end);
    grouped.set(day, [...(grouped.get(day) ?? []), i]);
  }
  return [...grouped.entries()]
    .map(([date, list]) => {
      const sorted = [...list].sort((a, b) => a.start.getTime() - b.start.getTime());
      let total = 0;
      let start = sorted[0].start.getTime();
      let end = sorted[0].end.getTime();
      for (const next of sorted.slice(1)) {
        if (next.start.getTime() <= end) end = Math.max(end, next.end.getTime());
        else {
          total += end - start;
          start = next.start.getTime();
          end = next.end.getTime();
        }
      }
      total += end - start;
      return { date, value: Math.round(total / 60_000) };
    })
    .filter((d) => d.value > 0 && d.value <= 1440);
}

/** The middle reading of each day: one odd reading does not move the day. */
export function medianByDay(readings: Reading[]): DayTotal[] {
  const grouped = new Map<string, number[]>();
  for (const r of readings) {
    if (!valid(r.at) || !Number.isFinite(r.value)) continue;
    const day = localDay(r.at);
    grouped.set(day, [...(grouped.get(day) ?? []), r.value]);
  }
  return [...grouped.entries()].map(([date, values]) => {
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return { date, value: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2 };
  });
}

/** Workouts of a minute or more, counted and timed per day they started. */
export function workoutsByDay(workouts: Workout[]): { date: string; count: number; minutes: number }[] {
  const grouped = new Map<string, { count: number; minutes: number }>();
  for (const w of workouts) {
    if (!valid(w.start) || !Number.isFinite(w.seconds) || w.seconds < 60) continue;
    const day = localDay(w.start);
    const t = grouped.get(day) ?? { count: 0, minutes: 0 };
    grouped.set(day, { count: t.count + 1, minutes: t.minutes + Math.round(w.seconds / 60) });
  }
  return [...grouped.entries()].map(([date, t]) => ({ date, ...t }));
}

/** Everything read, as one row per day, oldest first. */
export function buildDays(parts: {
  sleep?: DayTotal[];
  restingHr?: DayTotal[];
  hrv?: DayTotal[];
  steps?: DayTotal[];
  workouts?: { date: string; count: number; minutes: number }[];
}): WearableDay[] {
  const days = new Map<string, WearableDay>();
  const at = (date: string) => days.get(date) ?? days.set(date, { date }).get(date)!;
  for (const d of parts.sleep ?? []) at(d.date).sleepMinutes = d.value;
  for (const d of parts.restingHr ?? []) at(d.date).restingHr = Math.round(d.value);
  for (const d of parts.hrv ?? []) at(d.date).hrv = Math.round(d.value * 10) / 10;
  for (const d of parts.steps ?? []) if (d.value > 0) at(d.date).steps = Math.round(d.value);
  for (const d of parts.workouts ?? []) {
    at(d.date).workouts = d.count;
    at(d.date).workoutMinutes = d.minutes;
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}
