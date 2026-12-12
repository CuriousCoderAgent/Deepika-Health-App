/**
 * App Review rejected FitRocks Friends 1.0 on 11 December 2026 under guideline
 * 2.5.1: it used HealthKit without clearly identifying that in its interface
 * (fixed there in commit 9295a6f). Every place in this app that shows or asks
 * for health data names Apple Health on an iPhone, says what is read, and that
 * nothing is written back; these checks keep that from slipping.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const source = (...path: string[]) => readFileSync(join(import.meta.dirname, "..", ...path), "utf8");
const health = source("src", "screens", "Health.tsx");
const store = source("src", "healthStore.ts");
const consent = source("src", "health.ts");

/** A template-literal function from the source, filled in with the store's name. */
const filled = (name: string) =>
  (health.match(new RegExp(`export const ${name} = \\(name: string\\) =>\\s*\`([^\`]+)\``))?.[1] ?? "").replaceAll("${name}", "Apple Health");

test("Today's card says its numbers come from Apple Health, connected or not", () => {
  assert.match(health, /`Your week · from \$\{reading\.sourceName\}`/, "connected: \"Your week · from Apple Health\"");
  assert.match(health, /`Works with \$\{storeName\}`/, "the offer is headed \"Works with Apple Health\"");
  assert.match(
    health,
    /read your sleep, resting heart rate, heart rate variability, steps and workouts from \$\{storeName\}, so you and Deepika can see how your week is going\. It only reads, never writes/,
    "the offer names all five things it reads"
  );
  assert.match(consent, /reads your sleep, resting heart rate, heart rate variability \(HRV\), steps and workouts from \$\{storeName\}/, "so does the consent");
  assert.match(health, /Deepika sees this next to your check-ins/);
});

test("the panel on You names Apple Health, says what is read and why, and that nothing is written", () => {
  assert.match(health, /<Kicker>\{name\}<\/Kicker>/);
  assert.match(health, /`Works with \$\{name\}`/);
  const copy = filled("healthPanelCopy");
  assert.match(copy, /reads your sleep, resting heart rate, heart rate variability \(HRV\), steps and workouts from Apple Health/);
  assert.match(copy, /You and Deepika see/);
  assert.match(copy, /never writes anything to Apple Health/);
  assert.match(copy, /works just as well without it/, "optional");
  const you = source("src", "screens", "You.tsx");
  assert.ok(you.indexOf("<HealthPanel") > you.indexOf("Signed in as") && you.indexOf("<HealthPanel") < you.indexOf("Help with the app"), "it sits right under the account card");
});

test("who sees it is said wherever it is shown: only her and Deepika", () => {
  const line = filled("privacyLine");
  assert.match(line, /These come from Apple Health\. Only you and Deepika can see them, and nothing is ever written back to Apple Health\./);
  assert.match(consent, /which only you and Deepika can see/);
  assert.match(consent, /It never writes anything to \$\{storeName\}/);
});

test("only the five categories shown are asked for, and only to read", () => {
  for (const type of [
    "HKCategoryTypeIdentifierSleepAnalysis",
    "HKQuantityTypeIdentifierRestingHeartRate",
    "HKQuantityTypeIdentifierHeartRateVariabilitySDNN",
    "HKQuantityTypeIdentifierStepCount",
    "HKWorkoutTypeIdentifier",
  ])
    assert.ok(store.includes(`"${type}"`), type);
  assert.equal(new Set(store.match(/"HK\w+Identifier\w*"/g) ?? []).size, 5, "nothing else from Apple Health");
  assert.ok(!/toShare|saveQuantitySample|saveWorkout|insertRecords|accessType: "write"/.test(store), "nothing is ever written");
  assert.ok(/requestAuthorization\(\{ toRead:/.test(store));
});

test("no score, readiness or rings anywhere it shows", () => {
  // What is shown, not the comments that state the rule.
  const shown = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
  const words = (shown(health) + shown(source("..", "lib", "wearable.ts"))).toLowerCase();
  for (const banned of ["readiness", "score:", "your score", "rings", "sleep stage"]) assert.ok(!words.includes(banned), banned);
});
