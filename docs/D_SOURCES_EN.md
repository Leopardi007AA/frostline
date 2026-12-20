# D — Emergency numbers, shelters and Overpass sources

For Italy, the supplied European Commission source lists 112 as the European Emergency Number and 118 for medical rescue. The Respond menu therefore distinguishes 112 general emergency from 118 medical emergency. [1]

OpenStreetMap defines `amenity=shelter` as a small structure designed to protect against bad weather. Its examples include gazebos, basic huts and public-transport shelters. This tag alone does not establish a heated emergency centre, current opening, capacity, accessibility or suitability for an emergency. The D wording is therefore **mapped weather shelter**, with availability requiring confirmation. [2]

The OpenStreetMap Overpass API page lists public instances and their usage policies. It lists dresel.systems regional endpoints as free to use without an API key, with a four-parallel-query limit per IP per region and a request to identify the app through User-Agent or Referer. Private.coffee permits project use and requests advance notice for large-scale projects. These policies support small, user-triggered lookups; they do not guarantee service availability. [3]

## Source-to-wording checks

| Source | Supported wording | D documentation use |
| --- | --- | --- |
| European Commission, Italy national disaster-management system | The emergency-contact section lists European Emergency Number 112 and medical rescue 118. [1] | Italy selector labels; check labels without activating Call during tests or recording. |
| OpenStreetMap Wiki, `amenity=shelter` | A mapped shelter is a small structure for weather protection; the page distinguishes disaster/war-related tagging. [2] | Say mapped weather shelter, not guaranteed warm refuge or verified emergency centre. |
| OpenStreetMap Wiki, Overpass API public instances | dresel.systems lists regional endpoints including Europe and North America; Private.coffee is a global-data instance with project-use guidance. [3] | Regional endpoint selection with global fallback; bounded requests and honest cache/error states. |

The three supplied pages were fetched and read for this D documentation pass on 20 December 2026. This note does not certify the app or audit every country's number in the existing selector.

## Implementation reference

The current role-D implementation reviewed for these documents is `/home/ubuntu/frostlined/js/respond.js`. This local code is the basis for the descriptions below, not an external authority or a record of physical-phone testing.

- **Status:** the GPS line is separate from weather at the selected Radar location. Radar weather includes its observation/model time and simulation/offline labels where applicable. Sharing is explicit and the output is a draft.
- **Places:** OpenStreetMap points are queried within 10 km around the chosen Radar or GPS centre. Distances are straight-line. A same-centre list may be cached on the device for up to 24 hours; cached results are labelled. Map tiles and directions need internet.
- **Endpoints:** the current code tries `https://ovp.dresel.systems/api/interpreter` for its Europe coordinate bounds, or `https://ovp.dresel.systems/api-na/interpreter` for its North America bounds. It then uses `https://overpass.private.coffee/api/interpreter` as global fallback. Regional attempts have a 25-second deadline; the global fallback has 12 seconds, within a 40-second total search budget. A real regional query took 14.18 seconds, motivating this correction. Regional selection uses simple coordinate bounds, not a guarantee of dataset coverage.
- **Brief:** report location comes from selected Radar state, not a live GPS fix. Mapped results are included only when their search centre matches that Radar location within the implementation's tolerance. Opening, heating, accessibility and emergency suitability are unverified.
- **SOS:** local screen beacon with optional sound/vibration, a flashing-light warning and a steady-light option. It does not transmit location or contact rescuers. The D recording plan limits the SOS shot to two seconds and requires the warning before it; this is an editorial precaution, not a guarantee that flashing is safe.

## Network checks reported during integration

The integration lead reported a successful real Open-Meteo response for Milano, showing 7.2 C at 12:15, and a successful Europe dresel query returning 561 elements. The previously used main Overpass endpoint returned HTTP 406; Private.coffee returned a server runtime error in that check. These are reported network checks, not physical-phone tests, verified facility availability or a guarantee that subsequent requests will succeed. They explain the endpoint correction and the need to preserve fallback/error/cache handling.

A real-screen 60-second D draft has been exported in 1080p with timed captions and AI narration (Charon), labeled in the video. Its GPS is browser-emulated at the public Milano center; weather and map lookups are real. D's own-voice recording, physical Android/iPhone checks, final team video and YouTube upload remain pending. The original D guide's attribution of base-code generation to Claude is reported from that guide and has not been personally verified; new Manus assistance is disclosed separately in `D_DEVPOST_EN.txt`.

## References

[1]: https://civil-protection-humanitarian-aid.ec.europa.eu/what/civil-protection/national-disaster-management-system/italy_en "European Commission — Italy national disaster-management system and emergency contacts"
[2]: https://wiki.openstreetmap.org/wiki/Tag:amenity=shelter "OpenStreetMap Wiki — amenity=shelter weather-protection structures"
[3]: https://wiki.openstreetmap.org/wiki/Overpass_API "OpenStreetMap Wiki — Overpass API public instances and usage policies"
