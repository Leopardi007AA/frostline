# FROSTLINE — Winter Emergency Co-Pilot

Hackstead: Winterfest · Winter Emergency Services

FROSTLINE is an installable, mobile-first educational app that helps people prepare for, survive, and respond to winter emergencies. The app uses a modular, no-build-step architecture and is hosted on GitHub Pages.

## Project structure and ownership

| Path | Owner | Contents |
|---|---|---|
| `index.html`, `manifest.json`, `icon.svg` | A — Team Leader | App entry point and install metadata |
| `css/style.css`, `js/` and `sw.js` | A — Team Leader | Shared visual system, app shell, navigation, snow, offline support |
| `css/radar.css`, `js/radar.js`, `js/risk.js` | B — Radar | Weather, risk score, frostbite clock, forecast, Storm Lab |
| `css/survive.css`, `js/survive.js`, `js/scenarios.js` | C — Survive | Survival missions, warmth meter, guidance, stars and rank |
| `css/respond.css`, `js/respond.js` | D — Respond | SOS, status sharing, nearby help, Neighbor Watch, responder brief |
| `docs/` | Team | Devpost draft, video script, and optional Survive scenario |

Keep the runtime filenames and paths in `index.html` and `sw.js` aligned when changing the structure. Each role should primarily edit its own module files; shared-shell or cross-module changes should be coordinated with A.

## Modes

- **RADAR:** live weather, a 0–100 danger score, wind chill, frostbite clock, 48-hour outlook, equipment checklist, and Storm Lab.
- **SURVIVE:** interactive winter-emergency scenarios with explanations, a warmth meter, stars, and rank. Designed to work offline.
- **RESPOND:** SOS beacon, location/status message, nearby-help map, Neighbor Watch, and responder brief.

## Run and deploy

There is no build step. Open `index.html` through a local HTTP server or visit the GitHub Pages site. GitHub Pages should deploy from the `main` branch and `/ (root)`.

## Data, safety, and AI transparency

Weather: Open-Meteo. Maps and places: OpenStreetMap, Overpass API, and Leaflet. FROSTLINE is an educational project, not an emergency service. In a real emergency, call your local emergency number. Do not use demo controls to place real emergency calls.

Complete the team contribution and AI-use statements truthfully before submission. The draft templates are in `docs/DEVPOST_TEXT_EN.txt` and `docs/VIDEO_SCRIPT_EN.txt`; replace all bracketed placeholders and remove any claims the team has not personally verified.
