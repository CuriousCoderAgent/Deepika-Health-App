/**
 * Reading the phone's own health store, read-only: Apple Health on an iPhone
 * (@kingstinct/react-native-healthkit), Health Connect on Android
 * (react-native-health-connect). Adapted from FitRocks Friends'
 * src/services/native-health.ts (claude/launch). Only what the app shows is
 * asked for — sleep, resting heart rate, HRV, steps and workouts — and nothing
 * is ever written back. healthStore.web.ts stands in for it in a browser.
 */
import { Platform } from "react-native";
import type { WearableDay, WearableSource } from "../../lib/wearable";
import { buildDays, medianByDay, sleepByDay, workoutsByDay } from "./healthDays";
import { localDay } from "../../lib/wearable";

/** Four weeks: this week, last week and a baseline for the comparisons. */
const DAYS_READ = 28;

export type HealthRead = { source: WearableSource; days: WearableDay[] };

/** Which store this phone has, or null where there is none to read. */
export const phoneSource: WearableSource | null =
  Platform.OS === "ios" ? "apple_health" : Platform.OS === "android" ? "health_connect" : null;

const window = () => {
  const from = new Date(Date.now() - DAYS_READ * 86_400_000);
  from.setHours(0, 0, 0, 0);
  return { from, to: new Date() };
};

const IOS_TYPES = [
  "HKCategoryTypeIdentifierSleepAnalysis",
  "HKQuantityTypeIdentifierRestingHeartRate",
  "HKQuantityTypeIdentifierHeartRateVariabilitySDNN",
  "HKQuantityTypeIdentifierStepCount",
  "HKWorkoutTypeIdentifier",
] as const;

async function readAppleHealth(ask: boolean): Promise<HealthRead | null> {
  const health = await import("@kingstinct/react-native-healthkit");
  if (!(await health.isHealthDataAvailableAsync())) throw new Error("Apple Health isn't available on this iPhone.");
  if (ask) {
    if (!(await health.requestAuthorization({ toRead: [...IOS_TYPES] }))) throw new Error("Apple Health didn't finish asking. Nothing was read.");
  } else if (Number(await health.getRequestStatusForAuthorization({ toRead: [...IOS_TYPES] })) !== 2) {
    // 2 is "unnecessary": nothing left to ask. Otherwise a quiet read waits for her to tap Connect.
    return null;
  }
  const { from, to } = window();
  const date = { startDate: from, endDate: to, strictStartDate: true, strictEndDate: true };
  const [sleep, resting, hrv, steps, workouts] = await Promise.all([
    health.queryCategorySamples("HKCategoryTypeIdentifierSleepAnalysis", { filter: { date }, limit: 1000, ascending: true }),
    health.queryQuantitySamples("HKQuantityTypeIdentifierRestingHeartRate", { filter: { date }, limit: 200, ascending: false, unit: "count/min" }),
    health.queryQuantitySamples("HKQuantityTypeIdentifierHeartRateVariabilitySDNN", { filter: { date }, limit: 600, ascending: false, unit: "ms" }),
    health.queryStatisticsCollectionForQuantity("HKQuantityTypeIdentifierStepCount", ["cumulativeSum"], from, { day: 1 }, { filter: { date }, unit: "count" }),
    health.queryWorkoutSamples({ filter: { date }, limit: 200, ascending: false }),
  ]);
  // Asleep, of any kind (unspecified, core, deep, REM). Time in bed awake is not sleep.
  const asleep = new Set([1, 3, 4, 5]);
  const plainWorkouts = workouts.map((w) => {
    const plain = w.toJSON();
    w.dispose();
    return { start: new Date(plain.startDate), seconds: Math.round(plain.duration.quantity) };
  });
  return {
    source: "apple_health",
    days: buildDays({
      sleep: sleepByDay(sleep.filter((s) => asleep.has(Number(s.value))).map((s) => ({ start: new Date(s.startDate), end: new Date(s.endDate) }))),
      restingHr: medianByDay(resting.map((s) => ({ at: new Date(s.endDate), value: s.quantity }))),
      hrv: medianByDay(hrv.map((s) => ({ at: new Date(s.endDate), value: s.quantity }))),
      steps: steps
        .filter((d) => d.startDate && (d.sumQuantity?.quantity ?? 0) > 0)
        .map((d) => ({ date: localDay(new Date(d.startDate!)), value: d.sumQuantity!.quantity })),
      workouts: workoutsByDay(plainWorkouts),
    }),
  };
}

async function readHealthConnect(ask: boolean): Promise<HealthRead | null> {
  const health = await import("react-native-health-connect");
  if (!(await health.initialize())) throw new Error("Health Connect isn't available on this phone.");
  const wanted = [
    { accessType: "read", recordType: "SleepSession" },
    { accessType: "read", recordType: "RestingHeartRate" },
    { accessType: "read", recordType: "HeartRateVariabilityRmssd" },
    { accessType: "read", recordType: "Steps" },
    { accessType: "read", recordType: "ExerciseSession" },
  ] as Parameters<typeof health.requestPermission>[0];
  const granted = ask ? await health.requestPermission(wanted) : await health.getGrantedPermissions();
  const has = (type: string) => granted.some((p) => "recordType" in p && p.accessType === "read" && p.recordType === type);
  if (!["SleepSession", "RestingHeartRate", "HeartRateVariabilityRmssd", "Steps", "ExerciseSession"].some(has)) {
    if (!ask) return null;
    throw new Error("Nothing was shared from Health Connect. Project You works just as well without it.");
  }
  const { from, to } = window();
  const timeRangeFilter = { operator: "between" as const, startTime: from.toISOString(), endTime: to.toISOString() };
  const [sleep, resting, hrv, steps, sessions] = await Promise.all([
    has("SleepSession") ? health.readRecords("SleepSession", { timeRangeFilter, pageSize: 200 }) : { records: [] },
    has("RestingHeartRate") ? health.readRecords("RestingHeartRate", { timeRangeFilter, pageSize: 200 }) : { records: [] },
    has("HeartRateVariabilityRmssd") ? health.readRecords("HeartRateVariabilityRmssd", { timeRangeFilter, pageSize: 600 }) : { records: [] },
    has("Steps")
      ? health.aggregateGroupByPeriod({ recordType: "Steps", timeRangeFilter, timeRangeSlicer: { period: "DAYS", length: 1 } })
      : [],
    has("ExerciseSession") ? health.readRecords("ExerciseSession", { timeRangeFilter, pageSize: 200 }) : { records: [] },
  ]);
  return {
    source: "health_connect",
    days: buildDays({
      sleep: sleepByDay(sleep.records.map((r) => ({ start: new Date(r.startTime), end: new Date(r.endTime) }))),
      restingHr: medianByDay(resting.records.map((r) => ({ at: new Date(r.time), value: r.beatsPerMinute }))),
      hrv: medianByDay(hrv.records.map((r) => ({ at: new Date(r.time), value: r.heartRateVariabilityMillis }))),
      steps: steps.filter((d) => d.result.COUNT_TOTAL > 0).map((d) => ({ date: localDay(new Date(d.startTime)), value: d.result.COUNT_TOTAL })),
      workouts: workoutsByDay(
        sessions.records.map((r) => ({ start: new Date(r.startTime), seconds: (Date.parse(r.endTime) - Date.parse(r.startTime)) / 1000 }))
      ),
    }),
  };
}

/**
 * The last four weeks, summed per day. `ask` shows the system's permission
 * screen (only when she taps Connect); without it nothing is ever asked, and
 * null means there is nothing it may read quietly.
 */
export async function readHealthStore(ask: boolean): Promise<HealthRead | null> {
  if (phoneSource === "apple_health") return readAppleHealth(ask);
  if (phoneSource === "health_connect") return readHealthConnect(ask);
  return null;
}

/** Where she stops access altogether: the phone's own settings. */
export async function openHealthSettings(): Promise<void> {
  if (phoneSource === "health_connect") {
    const health = await import("react-native-health-connect");
    health.openHealthConnectSettings();
    return;
  }
  const { Linking } = await import("react-native");
  await Linking.openSettings();
}
