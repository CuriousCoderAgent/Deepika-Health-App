# The logo

`project-you-logo.png` is Deepika's logo, as she made it: "Project You by
Deepika — Your journey to better health." It is the only logo. Do not edit,
redraw, recolour or replace it.

Every other image of it — the app icons, the web app's icons and sign-in
logo, the phone app's icon and splash, the website's mark and link preview —
is made from this file by `make-assets.mjs`, which only scales it, takes the
figure above the lettering where an icon is too small to read words, or lifts
it off its white for a page: the white around and inside it becomes
transparent, and every other pixel stays as she drew it. Icons keep the
white, since Apple refuses an app icon with transparency.

`project-you-logo-transparent.png` is that cut-out at full size, for anyone
who needs the logo on something other than white. Her lettering is dark
green, made for light backgrounds, so it is for light backgrounds still.

```bash
node brand/make-assets.mjs
```
