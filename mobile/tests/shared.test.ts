/**
 * The app shares a few of the website's own modules (metro.config.cjs) so the
 * two cannot drift apart. Only pure files that import nothing but each other
 * may be shared: anything reaching the database, the server or the browser
 * would be bundled into the app, or break it.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = resolve(here, "..");
const lib = resolve(app, "..", "lib");
const ALLOWED = new Set(["types.ts", "dayView.ts", "calendar.ts", "brand.ts", "thread.ts", "onboardingQuestions.ts", "wearable.ts"]);

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sources(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []
  );
// Import lines only: "from" at the end of an import, export or the closing
// line of a multi-line import, never inside a comment.
const importsOf = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/^\s*(?:import|export|\})[^\n]*?\bfrom\s+"([^"]+)"/gm)].map((m) => m[1]);

test("the app takes nothing from the website's lib/ but the shared, pure files", () => {
  for (const file of [join(app, "App.tsx"), ...sources(join(app, "src"))]) {
    for (const spec of importsOf(file)) {
      if (!spec.startsWith(".")) continue;
      const target = resolve(dirname(file), spec);
      if (!target.startsWith(lib)) continue;
      const name = relative(lib, target).replace(/(\.ts)?$/, ".ts");
      assert.ok(ALLOWED.has(name), `${relative(app, file)} imports lib/${name}, which is not shared with the app`);
    }
  }
});

test("each shared file imports only other shared files", () => {
  for (const name of ALLOWED) {
    for (const spec of importsOf(join(lib, name))) {
      assert.ok(spec.startsWith("./"), `lib/${name} imports ${spec}`);
      assert.ok(ALLOWED.has(spec.slice(2).replace(/(\.ts)?$/, ".ts")), `lib/${name} imports ${spec}, which is not shared`);
    }
  }
});
