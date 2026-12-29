# Security

LeatherKit is a static, single-file web app with no backend, no accounts and
no network calls of its own, which keeps its attack surface small.

Notes for reviewers:

- All user-entered text (project names) is HTML-escaped before rendering, so
  log entries cannot inject markup into the page.
- State lives in `localStorage` under `leatherkit_v1` and is parsed
  defensively: malformed or missing data falls back to defaults instead of
  crashing the page.
- The copy-summary feature uses the Clipboard API with a manual-copy
  fallback; it only ever copies text the app generated from your own inputs.
- No `eval`, no remote scripts. The only external resources are Google Fonts
  stylesheets and the two local `.webp` photographs.

Found an issue? Open an issue on the GitHub repository with steps to
reproduce. Please do not include personal data from your own log.
