/** Raw samples summed into one row per day (src/healthDays.ts), on the phone's own calendar. */
import test from "node:test";
import assert from "node:assert/strict";
import { buildDays, medianByDay, sleepByDay, workoutsByDay } from "../src/healthDays.ts";

const at = (s: string) => new Date(s);

test("sleep belongs to the day she woke up, and overlapping samples count once", () => {
  const nights = sleepByDay([
    { start: at("2026-12-18T23:00:00"), end: at("2026-12-19T03:00:00") },
    { start: at("2026-12-19T02:30:00"), end: at("2026-12-19T06:30:00") }, // overlaps the first by 30 minutes
    { start: at("2026-12-19T14:00:00"), end: at("2026-12-19T14:20:00") }, // a nap the same day
    { start: at("2026-12-20T05:00:00"), end: at("2026-12-20T04:00:00") }, // ends before it starts: ignored
  ]);
  assert.deepEqual(nights, [{ date: "2026-12-19", value: 470 }]);
});

test("a day's heart readings are its middle one; workouts under a minute are not workouts", () => {
  assert.deepEqual(medianByDay([
    { at: at("2026-12-19T07:00:00"), value: 61 },
    { at: at("2026-12-19T12:00:00"), value: 90 },
    { at: at("2026-12-19T21:00:00"), value: 63 },
  ]), [{ date: "2026-12-19", value: 63 }]);
  assert.deepEqual(workoutsByDay([
    { start: at("2026-12-19T07:00:00"), seconds: 1800 },
    { start: at("2026-12-19T18:00:00"), seconds: 2400 },
    { start: at("2026-12-19T19:00:00"), seconds: 30 },
  ]), [{ date: "2026-12-19", count: 2, minutes: 70 }]);
});

test("everything read becomes one row per day, oldest first", () => {
  assert.deepEqual(
    buildDays({
      sleep: [{ date: "2026-12-19", value: 430 }],
      steps: [{ date: "2026-12-18", value: 6012.4 }, { date: "2026-12-19", value: 0 }],
      restingHr: [{ date: "2026-12-19", value: 62.4 }],
      hrv: [{ date: "2026-12-19", value: 41.26 }],
      workouts: [{ date: "2026-12-18", count: 1, minutes: 35 }],
    }),
    [
      { date: "2026-12-18", steps: 6012, workouts: 1, workoutMinutes: 35 },
      { date: "2026-12-19", sleepMinutes: 430, restingHr: 62, hrv: 41.3 },
    ]
  );
});
