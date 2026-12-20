# Role D browser test report

Run: 2026-12-20T11:26:57.132Z. Preview: `https://leopardi007aa.github.io/frostline/`. Chromium: 161.0.8219.4.

**37/37 tests passed; 0 failed.** Application code and other role documents were not modified.

## Method and fixtures

The suite drives the real loaded app with Playwright and blocks service workers. Open-Meteo, geocoding, Overpass and OSM tiles use deterministic external fixtures. GPS coordinates are mocked at the browser geolocation boundary; Radar uses Fairbanks and GPS uses fictional-test Milano coordinates. Native share, audio, vibration and wake lock are instrumented to avoid destructive side effects. No Call, WhatsApp or directions link is clicked. Chromium clipboard success and execCommand fallback are exercised.

These are browser regression tests, not live weather/Overpass checks. Real-phone GPS, audible Morse, vibration, wake-lock hardware, iOS/Safari, share-sheet delivery and service-worker offline installation remain unverified. Pagehide is a synthetic browser lifecycle event; physical backgrounding is not established.

## Failures

No failing browser assertions.

## Test results

| Test | Result |
|---|---|
| Six Respond cards and safety copy; no emergency call clicked | PASSED |
| Respond navigation isolates the active tab (integration) | PASSED |
| Emergency number changes, valid options, link and reload persistence | PASSED |
| Malformed saved number and non-array neighbors fall back safely | PASSED |
| Invalid JSON local storage is contained | PASSED |
| Malformed neighbor entries sanitized; legacy/date labels and limits | PASSED |
| Status GPS and Radar weather provenance; editable draft screenshot | PASSED |
| Status GPS denied produces honest manual-location draft | PASSED |
| Status GPS timeout produces honest manual-location draft | PASSED |
| Status GPS unavailable produces honest manual-location draft | PASSED |
| Status GPS invalid produces honest manual-location draft | PASSED |
| Status GPS out-of-order OK → HELP; latest request wins and sharing hidden while pending | PASSED |
| Simulation explicitly labeled in status and brief through real Storm Lab | PASSED |
| Offline cached weather marked in status | PASSED |
| Editable WhatsApp encoding, native-share boundary, empty-draft controls | PASSED |
| Real Chromium clipboard success | PASSED |
| Clipboard rejection falls back to real execCommand copy and cleans temporary textarea | PASSED |
| Clipboard total failure gives manual-copy guidance | PASSED |
| Unavailable share falls back to clipboard; share cancel is not an error | PASSED |
| SOS steady light, dialog focus, Tab trap, no duplicates, Escape and cleanup screenshot | PASSED |
| SOS stop button and late wake-lock resolution release cleanly | PASSED |
| SOS pagehide cleanup (browser event) and reduced-motion defaults | PASSED |
| Map Radar center and real Leaflet rendering, sorted list, invalid entries and escaped OSM names | PASSED |
| Map GPS center distinctly labeled; brief excludes different GPS-center results | PASSED |
| Map regional endpoint failure succeeds through global fallback fixture | PASSED |
| Map HTTP failure never reuses another center | PASSED |
| Map empty results honest message | PASSED |
| Map malformed response gives recoverable error | PASSED |
| Map overlapping Radar → GPS HTTP searches; latest center wins | PASSED |
| Map pending GPS → Radar race; old GPS cannot replace selected center | PASSED |
| Map same-center cache works offline and HTTP failure; cache expiry enforced | PASSED |
| Brief selected-center provenance, facilities, checked-today count, copy and screenshot | PASSED |
| Radar location change invalidates map and brief excludes old center | PASSED |
| Neighbors add via button/Enter, trim/empty handling, check, reset, remove, focus and persistence | PASSED |
| Neighbor XSS strings render as text before and after reload | PASSED |
| Neighbor cap 50 and old check date excluded from today brief | PASSED |
| Mobile widths 320/360/390/414/768: no horizontal document overflow in populated Role D | PASSED |

## Screenshot evidence — synthetic fixtures

All screenshots show the real app UI with **synthetic weather/GPS/map data**, not real emergency conditions or verified facilities. The map grid is explicitly a TEST FIXTURE TILE. SOS is steady light only; flashing, sound and vibration were disabled.

- [D_status — fixture screenshot](screenshots/D_status.png): External weather, GPS and/or map tiles are synthetic test fixtures. Real app UI.
- [D_sos — fixture screenshot](screenshots/D_sos.png): Steady light only, flash/sound/vibration unchecked; hardware stubbed.
- [D_map — fixture screenshot](screenshots/D_map.png): External weather, GPS and/or map tiles are synthetic test fixtures. Real app UI.
- [D_brief — fixture screenshot](screenshots/D_brief.png): External weather, GPS and/or map tiles are synthetic test fixtures. Real app UI.

## Reproduce

```bash
NODE_PATH=/home/ubuntu/work/qa/node_modules node /home/ubuntu/work/frostline/docs/tests/respond.spec.cjs
# Optional: BASE_URL=http://127.0.0.1:3000 PLAYWRIGHT_PATH=/absolute/path/to/playwright
```

The server readiness check retries for up to 90 seconds and prints progress. Full test errors, loaded source SHA-256 values, requested fixture centers, mobile metrics and browser diagnostics are in [results.json](tests/results.json).
