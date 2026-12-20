# FROSTLINE — Winter Emergency Co-Pilot

Hackstead: Winterfest · Winter Emergency Services

FROSTLINE is a mobile-first educational web app that helps people prepare for, survive, and respond to winter emergencies. It uses a modular, no-build-step architecture and is published on GitHub Pages. It includes a web app manifest and service worker; installation availability depends on the browser and device.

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

- **RADAR:** weather data, a project-defined 0–100 hazard indicator, wind chill, frostbite-risk bands, 48-hour outlook, equipment checklist, and Storm Lab simulation. The score is an educational heuristic, not an official warning or validated prediction.
- **SURVIVE:** interactive winter-emergency scenarios with explanations, a warmth meter, stars, and rank. Designed to work offline.
- **RESPOND:** SOS beacon, user-triggered location/status message, nearby-help map, Neighbor Watch, and responder brief. Nearby places and map tiles require internet access.

## Run and deploy

There is no build step. Open `index.html` through a local HTTP server or visit [the published GitHub Pages site](https://leopardi007aa.github.io/frostline/). The verified Pages configuration publishes `main` from the repository root.

For local development, run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/`. The service worker and geolocation APIs generally require localhost or HTTPS.

The service worker caches this app's same-origin shell and static files. It does not cache external API requests, map data, or location-bearing requests. SURVIVE works from the cached app shell; RADAR can show its last saved forecast if one was previously loaded. Live weather, search, maps, and nearby-place lookups require a connection. These offline behaviours should be tested on the target browser/device before relying on them.

Run the service-worker regression tests with Node.js 18 or newer: `node --test tests/service-worker.test.cjs`.

## Data, safety, and AI transparency

Weather and geocoding: Open-Meteo. Maps and places: OpenStreetMap, Overpass API, and Leaflet. When the user requests GPS-based weather, status sharing or nearby search, the app may request precise device location. The selected coordinates are saved in browser storage for the chosen weather location and may be sent to Open-Meteo for forecasts; a status message can include coordinates and is shared only after the user chooses a share action. The app also stores the last forecast, preferences, checklist progress and Neighbor Watch entries in browser storage on the device. Avoid entering identifiable details about other people without their consent; clear the site's browser storage to remove saved app data.

FROSTLINE is an educational project, not an emergency service. Its hazard score is not an official alert; mapped facilities may be incomplete or outdated. In a real emergency, call your local emergency number first. The SOS animation is not a guaranteed distress signal. Do not use demo controls to place real emergency calls.

Complete the team contribution and AI-use statements truthfully before submission. The draft templates are in `docs/DEVPOST_TEXT_EN.txt` and `docs/VIDEO_SCRIPT_EN.txt`; replace all bracketed placeholders and remove any claims the team has not personally verified.
