# Contributing

LeatherKit is intentionally one self-contained `index.html` — no build step,
no framework, no dependencies to install.

To work on it:

1. Open `index.html` in a browser and make your change.
2. Keep the house rules: warm editorial palette (ivory, espresso, tan,
   bronze, amber, terracotta — never flat violet/green/blue), Fraunces +
   Inter, plain-language helpers beside every input, no pictographic emoji,
   inline SVG icons, `localStorage` key `leatherkit_v1` only.
3. If you touch any maths, hand-verify the new numbers first, then update
   `qa-test.js` and the hand-checked examples in `README.md` to match.
4. Run the tests before submitting: `node qa-test.js` must pass with zero
   uncaught errors.

New presets are welcome if their panel lists are realistic and their totals
are hand-checked in the QA file. Please keep each change focused and explain
the bench reasoning, not just the code.
