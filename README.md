# LeatherKit — Cut, Stitch, Carry It For Years

A free, single-file leather-craft workbench planner. Pick a project, get a real
panel cut-list with waste, hide area and leather cost in rupees — plus a
saddle-stitch calculator with a visual stitch ruler, an ounce↔millimetre
thickness converter, edge-paint and conditioner estimators, a project log, a
leather guide, a workshop checklist and a bench quiz.

No signup, no backend, no tracking. Everything runs in one `index.html` and
your data stays in your browser's local storage.

**Live site:** https://abhiramunni.github.io/leatherkit/

## Features

- **Project planner** — six presets (bifold wallet, card holder, belt, tote
  bag, notebook cover, key fob), each with a real panel cut-list (panel name,
  quantity, width × height in cm). Enter how many you will make, a waste %,
  hide size in square feet and price per square foot (₹). Outputs: net area in
  cm² and sq ft, area with waste, percentage of one hide, number of hides,
  and leather cost. The cut-list table scales with item quantity.
- **Stitch calculator** — seam length, stitches-per-inch selector (5–9), an
  editable thread factor (default 4× seam for saddle stitch) and tail
  allowance (default 15 cm). Outputs hole spacing in mm, hole count, and
  thread length in cm and metres, with a visual stitch ruler showing the holes.
- **Thickness converter** — slider 1–10 oz → mm (1 oz = 0.397 mm) with
  recommended uses per band, plus a mm → oz converter.
- **Edge & finish estimator** — total edge length, editable edge-paint rate
  (default 0.3 ml per 10 cm per coat) and coat count → millilitres needed;
  conditioner estimate from area in sq ft.
- **Project log** — three labelled sample projects, add / edit / delete,
  status (planned, cutting, stitching, finishing, done), hours, material cost
  in ₹, live totals, remove-samples button, and a two-tap erase-all.
- **Leather guide** — veg-tan, chrome-tan, full-grain, top-grain, suede and
  pull-up cards (best for, typical thickness, care); tap to expand.
- **Workshop checklist** — 8 steps from hide to finished piece, ticks and
  progress persisted.
- **Bench quiz** — 6 questions with explanations and a saved best score.
- **Plain-words guides** — 6 short answers with no unexplained jargon.
- **Copy summary** — one tap copies your current plan (cut list totals, stitch
  maths, log totals) as plain text, with an on-page fallback if the browser
  blocks clipboard access.
- Cinematic intro (tap to skip, quick version on return visits) and a
  three-step onboarding tour on first visit.

## How the maths works

- Panel area = width × height (cm²). Net area = sum over panels of
  area × panel qty × item qty.
- Area with waste = net × (1 + waste % / 100).
- Square feet = cm² ÷ 929.0304 (1 sq ft = 929.0304 cm²).
- Share of one hide = sq ft with waste ÷ hide size in sq ft.
- Leather cost = sq ft with waste × price per sq ft.
- Hole spacing = 25.4 mm ÷ stitches per inch.
- Hole count = round(seam cm ÷ 2.54 × SPI) + 1 (a hole at each end).
- Thread length = thread factor × seam length + tail allowance.
- Thickness: mm = oz × 0.397; oz = mm ÷ 0.397.
- Edge paint (ml) = edge length cm ÷ 10 × rate × coats.
- Conditioner (ml) = area sq ft × rate ml per sq ft.

## Hand-checked examples

These were verified by hand and are asserted in `qa-test.js`:

- **Bifold wallet (defaults):** panels 23×9.5 = 218.5, 22×9 = 198,
  6 × (10×6.5 = 65) = 390, 21×8.5 = 178.5 → net **985 cm²** = **1.06 sq ft**.
  With 15% waste: **1,132.75 cm²** = **1.22 sq ft**, which is **6.8%** of an
  18 sq ft hide. At ₹220/sq ft the leather costs **₹268**.
- **Other preset totals:** tote bag 5,182 cm², card holder 341.5 cm²,
  belt 453 cm², notebook cover 1,200 cm², key fob 52 cm².
- **Stitch (defaults):** 20 cm seam at 7 SPI → spacing 25.4/7 = **3.63 mm**,
  holes round(20/2.54 × 7) + 1 = **56**, thread 4 × 20 + 15 = **95 cm**
  (0.95 m). At 5 SPI: 5.08 mm spacing, 40 holes.
- **Thickness:** 5 oz = **1.99 mm**; 8 oz = 3.18 mm; 2 mm = 5.04 oz.
- **Edges:** 180 cm of edge at 0.3 ml/10 cm × 3 coats = **16.2 ml** of paint;
  2 sq ft at 5 ml/sq ft = **10.0 ml** of conditioner.
- **Sample log:** 3 projects, 9.5 hours, ₹2,920 total material cost, 1 done.

## Privacy

No account, no server, no analytics. All state (planner inputs, stitch
settings, project log, checklist ticks, quiz best score, intro flags) is saved
in your browser under a single localStorage key, `leatherkit_v1`. Erase it any
time with the two-tap erase button in the project log, or by clearing site
data. See `PRIVACY.md` and `STORAGE.md`.

## Run locally

Open `index.html` in any modern browser — that is all. The two photos
(`leatherkit-hero.webp`, `leatherkit-flatlay.webp`) sit beside it; if they are
missing the page still works, with warm gradient panels in their place. Fonts
load from Google Fonts when online and fall back gracefully offline.

## Tests

```
node qa-test.js
```

Runs 100+ jsdom assertions covering the hand-checked maths above, preset
switching, quantity scaling, stitch ruler rendering, thickness bands, log
add/edit/delete, sample removal, checklist persistence, quiz scoring and best
score, copy-summary fallback, the two-tap erase, and zero uncaught JS errors.
(Requires jsdom; the test resolves it from `../sundown/node_modules/jsdom`,
matching the sibling projects in this workspace.)

## Design

Warm editorial palette — ivory paper, espresso ink, tan, bronze, amber and
terracotta — with Fraunces display type and Inter body text. The layout is a
"workbench ruler": a measuring-tape top navigation with tick marks, the
cut-list table as centrepiece, and a stitch-ruler visual. Photography uses a
slow Ken Burns drift. No pictographic emoji; icons are inline SVG.

## Licence

MIT — see `LICENSE`.
