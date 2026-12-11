/**
 * Every image of the logo the app, the website and the phone app use, made
 * from Deepika's own file (brand/project-you-logo.png), which is never edited.
 *
 * Nothing here redraws or recolours it. The full logo is only scaled; the app
 * icons are the figure from it — the part above "Project You" — scaled onto
 * the same white it was made on, because a home-screen icon is too small for
 * the lettering to be read.
 *
 * Where the logo sits on a page rather than in an icon, it is lifted off that
 * white: the white around it and inside it (the gaps between strands of hair,
 * the insides of the letters) is made transparent, and every other pixel is
 * left as she drew it. Only along the outline, two pixels deep, is a pixel's
 * share of white taken out, so the edge stays smooth on any background.
 * Icons keep the white: Apple refuses an app icon that has transparency.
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

// The logo lifted off its white, as a canvas the transparent images are drawn
// from; and where the drawing itself starts and ends, so a page shows the logo
// without the empty margin her square file has around it.
const CONTENT = await page.evaluate(() => {
  const img = document.getElementById("logo");
  const W = img.width;
  const H = img.height;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const image = g.getImageData(0, 0, W, H);
  const d = image.data;
  // White: every channel 244 or more, and no colour to speak of. The palest part
  // of the drawing, the cream of the dress, is about 215 and stays.
  const white = new Uint8Array(W * H);
  for (let p = 0; p < W * H; p++) {
    const i = p * 4;
    const lo = Math.min(d[i], d[i + 1], d[i + 2]);
    const hi = Math.max(d[i], d[i + 1], d[i + 2]);
    white[p] = lo >= 244 && hi - lo <= 12 ? 1 : 0;
  }
  const EDGE = 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      const i = p * 4;
      if (white[p]) {
        d[i + 3] = 0;
        continue;
      }
      let nearWhite = false;
      for (let dy = -EDGE; dy <= EDGE && !nearWhite; dy++) {
        for (let dx = -EDGE; dx <= EDGE; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < W && yy < H && white[yy * W + xx]) {
            nearWhite = true;
            break;
          }
        }
      }
      if (!nearWhite) continue;
      // On the outline: how much of this pixel is white, taken out ("colour to alpha").
      const a = 1 - Math.min(d[i], d[i + 1], d[i + 2]) / 255;
      if (a <= 0) {
        d[i + 3] = 0;
        continue;
      }
      for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, Math.round(255 - (255 - d[i + k]) / a)));
      d[i + 3] = Math.round(a * 255);
    }
  }
  g.putImageData(image, 0, 0);
  window.cutOut = c;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let p = 0; p < W * H; p++) {
    if (d[p * 4 + 3] <= 8) continue;
    const x = p % W, y = (p / W) | 0;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const PAD = 8;
  x0 = Math.max(0, x0 - PAD);
  y0 = Math.max(0, y0 - PAD);
  x1 = Math.min(W - 1, x1 + PAD);
  y1 = Math.min(H - 1, y1 + PAD);
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
});
/** The height that keeps the trimmed logo's own shape at a given width. */
const tall = (width) => Math.round((width * CONTENT.h) / CONTENT.w);

/**
 * Draws part of the master into a square of `size`, scaled to fill `fill` of
 * it: on white, or with `clear`, lifted off the white onto nothing.
 */
async function render(file, size, { crop, fill, height = size, clear = false }) {
  const type = file.endsWith(".webp") ? "image/webp" : "image/png";
  const data = await page.evaluate(
    ({ size, height, crop, fill, type, clear }) => {
      const img = clear ? window.cutOut : document.getElementById("logo");
      const src = crop ?? { x: 0, y: 0, w: img.width, h: img.height };
      const c = document.createElement("canvas");
      c.width = size;
      c.height = height;
      const g = c.getContext("2d");
      if (!clear) {
        g.fillStyle = "#FFFFFF";
        g.fillRect(0, 0, size, height);
      }
      g.imageSmoothingQuality = "high";
      const scale = Math.min((size * fill) / src.w, (height * fill) / src.h);
      const w = src.w * scale;
      const h = src.h * scale;
      g.drawImage(img, src.x, src.y, src.w, src.h, (size - w) / 2, (height - h) / 2, w, h);
      return c.toDataURL(type, 0.9).split(",")[1];
    },
    { size, height, crop, fill, type, clear }
  );
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), Buffer.from(data, "base64"));
  console.log(`wrote ${file}`);
}

const mark = { crop: FIGURE, fill: 0.84 };
// Android and the installed web app cut a circle or squircle out of the
// middle: the figure has to sit inside the inner two thirds.
const safe = { crop: FIGURE, fill: 0.6 };
// Lifted off the white, for the logo on a page: the sign-in screens, first-run, the website's header.
const wholeClear = { crop: CONTENT, fill: 1, clear: true };
const figureClear = { crop: FIGURE, fill: 1, clear: true };

// Beside her original, for anyone who needs the logo on something other than white.
await render("brand/project-you-logo-transparent.png", CONTENT.w, { ...wholeClear, height: CONTENT.h });
console.log(`the logo's drawing: ${CONTENT.w} × ${CONTENT.h} at ${CONTENT.x},${CONTENT.y} in the master`);

// The phone app (mobile/app.json).
await render("mobile/assets/icon.png", 1024, mark);
await render("mobile/assets/adaptive-icon.png", 1024, safe);
await render("mobile/assets/logo.png", 720, { ...wholeClear, height: tall(720) });
await render("mobile/assets/figure.png", 384, figureClear);
await render("mobile/assets/splash-icon.png", 600, { ...wholeClear, height: tall(600) });

// The web app (app/manifest.ts, app/layout.tsx, the sign-in page).
await render("public/icons/icon-512.png", 512, mark);
await render("public/icons/icon-192.png", 192, mark);
await render("public/icons/icon-maskable-512.png", 512, safe);
await render("public/icons/icon-maskable-192.png", 192, safe);
await render("public/icons/apple-touch-icon.png", 180, mark);
await render("public/icons/favicon.png", 64, mark);
await render("public/icons/play-store-icon-512.png", 512, mark);
// Shown at 256px on the sign-in page: WebP at twice that is a tenth of the PNG.
await render("public/brand/logo.webp", 512, { ...wholeClear, height: tall(512) });
await render("public/brand/figure.webp", 192, figureClear);

// The website (website/src).
await render("website/src/mark.png", 128, figureClear);
await render("website/src/og.png", 1200, { crop: null, fill: 0.94, height: 630 });

await browser.close();
