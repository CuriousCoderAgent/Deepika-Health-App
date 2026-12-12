/** The app's settings, and the guard on the identifiers that cannot be taken back. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const appJson = JSON.parse(readFileSync(new URL("../app.json", import.meta.url), "utf8"));
const withGuard = require("../app.config.js");
const BRAND = /BRAND = "([^"]+)"/.exec(readFileSync(new URL("../../lib/brand.ts", import.meta.url), "utf8"))?.[1];

const build = (profile: string | undefined) => {
  const before = process.env.EAS_BUILD_PROFILE;
  if (profile === undefined) delete process.env.EAS_BUILD_PROFILE;
  else process.env.EAS_BUILD_PROFILE = profile;
  try {
    return withGuard({ config: appJson.expo });
  } finally {
    if (before === undefined) delete process.env.EAS_BUILD_PROFILE;
    else process.env.EAS_BUILD_PROFILE = before;
  }
};

test("the app is called what the website calls it", () => {
  assert.equal(appJson.expo.name, BRAND);
});

test("the identifiers are the settled ones, the domain reversed, the same on both stores", () => {
  assert.equal(appJson.expo.ios.bundleIdentifier, "com.projectyoubydeepika.app");
  assert.equal(appJson.expo.android.package, "com.projectyoubydeepika.app");
  for (const profile of [undefined, "simulator", "development", "preview", "production"]) {
    assert.equal(build(profile).name, BRAND, String(profile));
  }
});

test("the simulator profile really is unsigned: an iOS Simulator build", () => {
  const eas = JSON.parse(readFileSync(new URL("../eas.json", import.meta.url), "utf8"));
  assert.equal(eas.build.simulator.ios.simulator, true);
});

test("no permission is asked for that the app does not use: only reading the five health categories it shows", () => {
  // ADR-001: read-only and only what is shown — sleep, resting heart rate, HRV, steps, workouts.
  assert.deepEqual([...(appJson.expo.android.permissions ?? [])].sort(), [
    "android.permission.health.READ_EXERCISE",
    "android.permission.health.READ_HEART_RATE_VARIABILITY",
    "android.permission.health.READ_RESTING_HEART_RATE",
    "android.permission.health.READ_SLEEP",
    "android.permission.health.READ_STEPS",
  ]);
  assert.ok(!JSON.stringify(appJson.expo.android.permissions).includes("WRITE"), "nothing is written to Health Connect");
  const usage = [...JSON.stringify(appJson).matchAll(/"(NS\w+UsageDescription)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(usage, ["NSHealthShareUsageDescription", "NSHealthUpdateUsageDescription"], "no camera, photos, location or microphone prompts");
});

test("Apple Health is named plainly in the permission wording, read-only, with no background delivery", () => {
  // App Review rejected FitRocks 1.0 under guideline 2.5.1 for not naming Apple Health clearly.
  const plugin = appJson.expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === "@kingstinct/react-native-healthkit") as [string, Record<string, unknown>];
  assert.ok(plugin, "the Apple Health plugin is configured");
  const [, options] = plugin;
  assert.match(String(options.NSHealthShareUsageDescription), /from Apple Health/);
  assert.match(String(options.NSHealthShareUsageDescription), /Deepika/);
  assert.match(String(options.NSHealthUpdateUsageDescription), /never writes anything to Apple Health/);
  assert.equal(options.background, false);
  assert.equal(appJson.expo.ios.entitlements["com.apple.developer.healthkit"], true);
  assert.ok(appJson.expo.plugins.includes("./plugins/with-health-connect.cjs"), "Health Connect's privacy-policy screen is wired");
});
