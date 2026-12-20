# FROSTLINE — file map for contributors

The deployed app loads its files from the root-level `css/` and `js/` directories. They are grouped by module and ownership so each teammate can edit their own files without changing the app shell.

- **A / Team Leader:** `index.html`, `manifest.json`, `icon.svg`, `sw.js`, `css/style.css`, `js/app.js`, `js/boot.js`, `js/snow.js`, and repository-level `README.md`.
- **B / Radar:** `css/radar.css`, `js/radar.js`, `js/risk.js`.
- **C / Survive:** `css/survive.css`, `js/survive.js`, `js/scenarios.js`.
- **D / Respond:** `css/respond.css`, `js/respond.js`.

The supporting video script, Devpost draft, and optional fourth Survive scenario are in this `docs/` directory. The optional scenario is reference material only; it is not part of the live app unless C integrates and tests it.

After changing paths, update both `index.html` and the service-worker precache list in `sw.js`. Avoid putting credentials, API keys, personal contact details, or real emergency-call test data in this public repository.
