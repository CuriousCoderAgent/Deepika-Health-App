/** Where the app sends things: only somewhere it should. */
import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_ORIGIN, parseOrigin } from "../src/config.ts";

test("a bare https origin is used as given, tidied", () => {
  assert.equal(parseOrigin("https://ProjectYouApp.com/"), "https://projectyouapp.com");
  assert.equal(parseOrigin(" https://deepika-health-app.vercel.app "), "https://deepika-health-app.vercel.app");
  assert.equal(parseOrigin(DEFAULT_ORIGIN), DEFAULT_ORIGIN);
  assert.equal(DEFAULT_ORIGIN, "https://app.projectyoubydeepika.com", "store builds use the product's own domain");
});

test("plain http only on this computer, for development", () => {
  assert.equal(parseOrigin("http://localhost:3000"), "http://localhost:3000");
  assert.equal(parseOrigin("http://10.0.2.2:3000"), "http://10.0.2.2:3000", "the Android emulator's name for this computer");
  assert.equal(parseOrigin("http://projectyouapp.com"), null);
});

test("anything that is not just an origin is refused, so a typo cannot redirect a store build", () => {
  for (const bad of [
    "",
    "projectyouapp.com",
    "https://projectyouapp.com/api",
    "https://projectyouapp.com?x=1",
    "https://user:pass@projectyouapp.com",
    "javascript:alert(1)",
    "https://-bad.com",
  ]) {
    assert.equal(parseOrigin(bad), null, bad);
  }
});
