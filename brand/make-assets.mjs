/**
 * Every image of the logo the app, the website and the phone app use, made
 * from Deepika's own file (brand/project-you-logo.png), which is never edited.
 *
 * Nothing here redraws or recolours it. The full logo is only scaled; the app
 * icons are the figure from it — the part above "Project You" — scaled onto
 * the same white it was made on, because a home-screen icon is too small for
 * the lettering to be read.
 *
 *   node brand/make-assets.mjs        (needs Playwright and Chromium)
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const master = readFileSync(join(root, "brand", "project-you-logo.png")).toString("base64");

// Where the figure sits in the 1254 × 1254 master: measured, the halo to the
// tip of the leaf, and stopping above the lettering.
const FIGURE = { x: 424, y: 146, w: 380, h: 552 };

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<img id="logo" src="data:image/png;base64,${master}">`);
await page.evaluate(() => document.getElementById("logo").decode());

/** Draws part of the master into a white square of `size`, scaled to fill `fill` of it. */
async function render(file, size, { crop, fill, height = size }) {
  const type = file.endsWith(".webp") ? "image/webp" : "image/png";
  const data = await page.evaluate(
    ({ size, height, crop, fill, type }) => {
      const img = document.getElementById("logo");
      const src = crop ?? { x: 0, y: 0, w: img.width, h: img.height };
      const c = document.createElement("canvas");
      c.width = size;
      c.height = height;
      const g = c.getContext("2d");
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, size, height);
      g.imageSmoothingQuality = "high";
      const scale = Math.min((size * fill) / src.w, (height * fill) / src.h);
      const w = src.w * scale;
      const h = src.h * scale;
      g.drawImage(img, src.x, src.y, src.w, src.h, (size - w) / 2, (height - h) / 2, w, h);
      return c.toDataURL(type, 0.9).split(",")[1];
    },
    { size, height, crop, fill, type }
  );
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), Buffer.from(data, "base64"));
  console.log(`wrote ${file}`);
}

const mark = { crop: FIGURE, fill: 0.84 };
// Android and the installed web app cut a circle or squircle out of the
// middle: the figure has to sit inside the inner two thirds.
const safe = { crop: FIGURE, fill: 0.6 };
const whole = { crop: null, fill: 1 };

// The phone app (mobile/app.json).
await render("mobile/assets/icon.png", 1024, mark);
await render("mobile/assets/adaptive-icon.png", 1024, safe);
await render("mobile/assets/logo.png", 720, whole);
await render("mobile/assets/splash-icon.png", 600, whole);

// The web app (app/manifest.ts, app/layout.tsx, the sign-in page).
await render("public/icons/icon-512.png", 512, mark);
await render("public/icons/icon-192.png", 192, mark);
await render("public/icons/icon-maskable-512.png", 512, safe);
await render("public/icons/icon-maskable-192.png", 192, safe);
await render("public/icons/apple-touch-icon.png", 180, mark);
await render("public/icons/favicon.png", 64, mark);
await render("public/icons/play-store-icon-512.png", 512, mark);
// Shown at 256px on the sign-in page: WebP at twice that is a tenth of the PNG.
await render("public/brand/logo.webp", 512, whole);

// The website (website/src).
await render("website/src/mark.png", 128, mark);
await render("website/src/og.png", 1200, { crop: null, fill: 0.94, height: 630 });

await browser.close();
