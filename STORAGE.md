# Storage

All LeatherKit state is kept in one `localStorage` key: **`leatherkit_v1`**.

It holds a single JSON object:

- `seenIntro`, `onboarded` — intro and tour flags (return visits get the
  quick intro and no tour).
- `planner` — chosen preset, item quantity, waste %, hide size, price.
- `stitch` — seam length, SPI, thread factor, tail allowance.
- `thickness` — ounce slider value and mm input.
- `edge` — edge length, paint rate, coats, conditioner area and rate.
- `log` — your project entries (name, status, hours, material cost, sample
  flag). Three labelled samples are seeded on first visit.
- `checks` — eight booleans for the workshop checklist.
- `quizBest` — best quiz score, or `null` if never attempted.

Writes happen on every change. If storage is unavailable (private mode,
blocked cookies), the app runs in memory for that visit. Erasing uses the
two-tap button in the project log, which resets state to an empty log,
unticked checklist and no quiz score.
