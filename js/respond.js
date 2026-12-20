/* FROSTLINE - Respond (owner: D). No emergency calls are made automatically. */
(function () {
  'use strict';
  const F = window.Frost, root = document.getElementById('tab-respond');
  if (!F || !root) return;
  const NUMBERS = [['112', '112 - Europe / Italy'], ['118', '118 - Italy medical emergency'], ['911', '911 - USA / Canada'], ['999', '999 - United Kingdom'], ['000', '000 - Australia']];
  const SIGNATURE = 'Sent with FROSTLINE - Respond by Sekou Ahmed Nimaga';
  const TYPES = { hospital: ['Hospital', '#f43f5e'], fire_station: ['Fire station', '#fb923c'], police: ['Police', '#60a5fa'], shelter: ['Mapped weather shelter', '#4ade80'], assembly_point: ['Assembly point', '#c084fc'] };
  const $ = s => root.querySelector(s);
  let map = null, layer = null, result = null, searchId = 0, controller = null, statusId = 0;
  let sosOn = false, sosTimer = null, audio = null, wake = null, sosId = 0, previousFocus = null;
  let neighbors = [], persistent = true;
  const validPos = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const toRad = x => x * Math.PI / 180;
  function dist(a, b, c, d) {
    const h = Math.sin(toRad(c - a) / 2) ** 2 + Math.cos(toRad(a)) * Math.cos(toRad(c)) * Math.sin(toRad(d - b) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
  }
  function announce(text) { $('#rsNotice').textContent = text; }
  function snapshot() {
    const s = F.state;
    return { lat: s.lat, lon: s.lon, place: s.place || 'Unknown Radar place', weather: s.weather ? JSON.parse(JSON.stringify(s.weather)) : null, risk: s.risk ? JSON.parse(JSON.stringify(s.risk)) : null, offline: !navigator.onLine || /OFFLINE/.test(document.getElementById('rdHero')?.textContent || ''), simulation: /simulation/i.test(s.place || '') };
  }
  function weatherLines(s) {
    if (!s.weather || !s.risk) return ['Radar weather unavailable. Open Radar to load a forecast.'];
    const n = s.weather.now, r = s.risk;
    return [
      (s.simulation ? 'SIMULATION - not real conditions. ' : '') + 'Radar weather for ' + s.place + ' (not verified at your GPS position).',
      'Observation/model time: ' + (n.time || 'unavailable') + ' (Radar location time); ' + (s.offline ? 'OFFLINE / cached forecast - may be stale.' : 'check observation time before use.'),
      'Temperature ' + Math.round(n.temp) + ' C; wind chill ' + Math.round(r.wc) + ' C; danger ' + r.level.name + ' (' + r.score + '/100).',
      'Wind ' + Math.round(n.wind) + ' km/h; gusts ' + Math.round(n.gust) + ' km/h; snow ' + Number(n.snow || 0).toFixed(1) + ' cm/h; visibility ' + (n.vis >= 10000 ? '10+ km' : Math.round(n.vis) + ' m') + '.'
    ];
  }
  function gps() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('GPS is unavailable on this device.'));
      navigator.geolocation.getCurrentPosition(p => {
        if (!validPos(p.coords.latitude, p.coords.longitude)) return reject(new Error('Invalid GPS coordinates.'));
        resolve(p.coords);
      }, e => reject(new Error(e.code === 1 ? 'Location permission denied. Allow location in browser settings or use Radar.' : e.code === 3 ? 'GPS timed out. Try outdoors or use Radar.' : 'GPS position unavailable. Try again or use Radar.')), { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
    });
  }

  // Morse: three dots, three dashes, three dots; 1-unit symbol gaps,
  // 3-unit letter gaps and a 7-unit repeat gap. Never an emergency transmission.
  const U = 300, seq = [];
  [[1, 1, 1], [3, 3, 3], [1, 1, 1]].forEach((letter, li) => letter.forEach((units, si) => {
    seq.push([true, units * U], [false, (si === 2 ? (li === 2 ? 7 : 3) : 1) * U]);
  }));
  function stopSOS() {
    if (!sosOn) return;
    sosOn = false; sosId++; clearTimeout(sosTimer);
    document.getElementById('rsSos')?.remove();
    if (audio) { try { audio.gain.gain.value = 0; audio.osc.stop(); audio.ctx.close().catch(() => {}); } catch (_) {} audio = null; }
    if (wake) { wake.release().catch(() => {}); wake = null; }
    try { navigator.vibrate?.(0); } catch (_) {}
    previousFocus?.focus(); announce('SOS stopped.');
  }
  function startSOS() {
    if (sosOn) return;
    sosOn = true; const id = ++sosId; previousFocus = document.activeElement;
    const flash = $('#rsFlash').checked;
    const ov = document.createElement('div'); ov.id = 'rsSos'; ov.className = 'rs-sos';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'SOS beacon');
    ov.innerHTML = '<div class="rs-sos-msg"><b>SOS</b><span>... --- ...</span><p>' + (flash ? 'Flashing light active' : 'Steady light - no flashing') + '</p><button class="btn" id="rsStop">Stop SOS</button><span>Tap anywhere or press Escape to stop</span></div>';
    ov.addEventListener('click', stopSOS);
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); stopSOS(); } if (e.key === 'Tab') { e.preventDefault(); document.getElementById('rsStop')?.focus(); } });
    document.body.appendChild(ov); document.getElementById('rsStop').focus();
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { const ctx = new AC(), osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = 'sine'; osc.frequency.value = 880; gain.gain.value = 0; osc.connect(gain); gain.connect(ctx.destination); osc.start(); audio = { ctx, osc, gain }; ctx.resume().catch(() => {}); }
    } catch (_) {}
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(lock => { if (!sosOn || id !== sosId) lock.release().catch(() => {}); else wake = lock; }).catch(() => {});
    let i = 0;
    (function step() {
      if (!sosOn || id !== sosId) return;
      const s = seq[i++ % seq.length]; ov.classList.toggle('on', flash ? s[0] : true);
      if (audio) audio.gain.gain.value = $('#rsSound').checked && s[0] ? 0.12 : 0;
      try { if ($('#rsVibrate').checked && s[0]) navigator.vibrate?.(s[1]); } catch (_) {}
      sosTimer = setTimeout(step, s[1]);
    })();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSOS(); });
  window.addEventListener('pagehide', stopSOS);

  // Only the newest GPS request can publish a status; never share pending text.
  function syncShare() {
    const text = $('#rsMsg').value.trim();
    $('#rsWa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    $('#rsShare').disabled = !text; $('#rsCopy').disabled = !text;
    $('#rsShareRow').hidden = !text;
  }
  async function prepareStatus(kind) {
    const id = ++statusId, s = snapshot(), at = new Date().toLocaleString();
    $('#rsMsg').value = ''; $('#rsMsg').readOnly = true; $('#rsShareRow').hidden = true;
    announce('Getting your GPS position...');
    let where;
    try { const c = await gps(); where = 'GPS: https://maps.google.com/?q=' + c.latitude.toFixed(5) + ',' + c.longitude.toFixed(5) + ' (accuracy ' + Math.round(c.accuracy || 0) + ' m).'; }
    catch (e) { where = 'GPS unavailable: ' + e.message + ' Tell the recipient your location manually.'; }
    if (id !== statusId) return;
    $('#rsMsg').value = [(kind === 'ok' ? "I'm OK" : 'I NEED HELP') + ' - ' + at, where, ...weatherLines(s), 'This is a message draft, not an alert to emergency services. Call your local emergency number in a real emergency.', SIGNATURE].join('\n');
    $('#rsMsg').readOnly = false; syncShare(); announce('Message ready. Review before sharing; nothing was sent automatically.');
  }
  async function copy(text, btn) {
    if (!text.trim()) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('unavailable');
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const area = document.createElement('textarea'); area.value = text; area.style.position = 'fixed'; area.style.opacity = '0'; document.body.appendChild(area); area.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} area.remove();
      if (!ok) { announce('Copy unavailable. Select the message and copy it manually.'); return; }
    }
    const old = btn.textContent; btn.textContent = 'Copied!'; announce('Copied to clipboard.'); setTimeout(() => { btn.textContent = old; }, 1400);
  }

  function clearPlaces() { result = null; if (layer) { layer.remove(); layer = null; } }
  function drawPlaces(lat, lon, items) {
    if (!window.L) { $('#rsMap').hidden = true; return; }
    $('#rsMap').hidden = false;
    if (!map) { map = window.L.map('rsMap'); window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap contributors' }).addTo(map); }
    if (layer) layer.remove(); layer = window.L.layerGroup().addTo(map);
    map.setView([lat, lon], 12); setTimeout(() => map.invalidateSize(), 150);
    window.L.circleMarker([lat, lon], { radius: 9, color: '#fff', fillColor: '#5cd6ff', fillOpacity: 1 }).addTo(layer).bindPopup('Search center');
    items.slice(0, 40).forEach(h => window.L.circleMarker([h.lat, h.lon], { radius: 7, color: '#06121f', fillColor: TYPES[h.type][1], fillOpacity: 1 }).addTo(layer).bindPopup(F.esc(h.name) + '<br>' + h.km.toFixed(1) + ' km (straight line)'));
  }
  function showPlaces() {
    const r = result;
    $('#rsHelpList').innerHTML = '<p class="muted">' + (r.cached ? 'CACHED / OFFLINE - verify before use. ' : '') + F.esc(r.label) + ' · searched ' + F.esc(new Date(r.at).toLocaleString()) + ' · 10 km radius; straight-line distances.</p>' + (r.items.length ? r.items.slice(0, 12).map(h => '<div class="rs-help"><span class="rs-dot" style="background:' + TYPES[h.type][1] + '"></span><div><b>' + F.esc(h.name) + '</b><div class="muted">' + TYPES[h.type][0] + ' · ' + h.km.toFixed(1) + ' km</div></div><a class="btn" target="_blank" rel="noopener noreferrer" aria-label="Directions to ' + F.esc(h.name) + '" href="https://www.google.com/maps/dir/?api=1&destination=' + h.lat + ',' + h.lon + '">Go</a></div>').join('') : '<p>No mapped help points returned within 10 km. This does not mean help is unavailable.</p>');
    drawPlaces(r.lat, r.lon, r.items);
    if (!window.L) announce('Map library unavailable. The places list still works; map tiles and directions need internet.');
  }
  async function findHelp(lat, lon, label, id) {
    if (!validPos(lat, lon) || id !== searchId) return;
    $('#rsHelpList').textContent = 'Searching around ' + label + '...';
    const key = lat.toFixed(3) + ',' + lon.toFixed(3);
    const cached = F.load('respondHelp', null);
    function useCache() {
      if (!cached || cached.key !== key || !Array.isArray(cached.items) || Date.now() - cached.at > 86400000) return false;
      const items = cached.items.filter(h => validPos(h.lat, h.lon) && TYPES[h.type]).map(h => ({ ...h, km: dist(lat, lon, h.lat, h.lon) }));
      result = { ...cached, items, lat, lon, label, cached: true }; showPlaces(); return true;
    }
    if (!navigator.onLine) { if (!useCache()) { $('#rsHelpList').textContent = 'Offline. No saved places for this search center. Search online first; call your emergency number if needed.'; $('#rsMap').hidden = true; } return; }
    const q = '[out:json][timeout:20];(nwr["amenity"~"^(hospital|fire_station|police|shelter)$"](around:10000,' + lat + ',' + lon + ');nwr["emergency"="assembly_point"](around:10000,' + lat + ',' + lon + '););out center;';
    const ctl = new AbortController(); controller = ctl; const timer = setTimeout(() => ctl.abort(), 40000);
    try {
      // Small, user-triggered requests only. Regional instances permit app usage;
      // Private.coffee is the global fallback. Do not overload FOSSGIS servers.
      const endpoints = [];
      if (lat >= 34 && lat <= 72 && lon >= -25 && lon <= 45) endpoints.push('https://ovp.dresel.systems/api/interpreter');
      else if (lat >= 15 && lon >= -170 && lon <= -30) endpoints.push('https://ovp.dresel.systems/api-na/interpreter');
      endpoints.push('https://overpass.private.coffee/api/interpreter');
      let j, lastError, source;
      for (const endpoint of endpoints) {
        const attempt = new AbortController();
        const cancel = () => attempt.abort(); ctl.signal.addEventListener('abort', cancel, { once: true });
        const deadline = setTimeout(cancel, endpoint.includes('dresel') ? 25000 : 12000);
        try {
          if (ctl.signal.aborted) throw new Error('Search cancelled');
          const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q), signal: attempt.signal });
          if (!response.ok) throw new Error('HTTP ' + response.status);
          const data = await response.json(); if (!Array.isArray(data.elements)) throw new Error('Invalid places response');
          j = data; source = endpoint; break;
        } catch (e) { lastError = e; if (ctl.signal.aborted || id !== searchId) throw e; }
        finally { clearTimeout(deadline); ctl.signal.removeEventListener('abort', cancel); }
      }
      if (!j) throw lastError || new Error('No places service available');
      if (id !== searchId) return;
      const items = j.elements.map(e => { const t = e.tags || {}, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon, type = TYPES[t.amenity] ? t.amenity : t.emergency; return { name: t.name || TYPES[type]?.[0] || 'Help point', type, lat: la, lon: lo, km: validPos(la, lo) ? dist(lat, lon, la, lo) : Infinity }; }).filter(h => TYPES[h.type] && validPos(h.lat, h.lon)).sort((a, b) => a.km - b.km);
      result = { key, lat, lon, label, at: Date.now(), items, source, dataAt: j.osm3s?.timestamp_osm_base || null, cached: false }; F.save('respondHelp', result); showPlaces(); announce(items.length + ' mapped places found. Availability is not verified.');
    } catch (e) {
      if (id !== searchId) return;
      if (!useCache()) { clearPlaces(); $('#rsMap').hidden = true; $('#rsHelpList').textContent = 'Could not load places (' + (e.name === 'AbortError' ? 'request timed out' : e.message) + '). Check internet and try again. No previous-location results are used.'; }
    } finally { clearTimeout(timer); if (controller === ctl) controller = null; }
  }
  async function startSearch(useGps) {
    const id = ++searchId; controller?.abort(); clearPlaces(); $('#rsMap').hidden = true;
    if (useGps) {
      $('#rsHelpList').textContent = 'Getting your GPS position...';
      try { const c = await gps(); if (id === searchId) await findHelp(c.latitude, c.longitude, 'Your GPS position', id); }
      catch (e) { if (id === searchId) $('#rsHelpList').textContent = e.message; }
    } else {
      const s = snapshot(); if (!validPos(s.lat, s.lon)) { $('#rsHelpList').textContent = 'Open Radar and pick a place first.'; return; }
      await findHelp(s.lat, s.lon, s.place, id);
    }
  }
  F.on('frost:update', () => {
    if (!root.children.length) return;
    if (result && dist(result.lat, result.lon, F.state.lat, F.state.lon) > 0.1) { ++searchId; controller?.abort(); clearPlaces(); $('#rsMap').hidden = true; $('#rsHelpList').textContent = 'Radar location changed. Search again to refresh nearby help.'; }
  });

  function saveNeighbors() {
    try { localStorage.setItem('frost:neighbors', JSON.stringify(neighbors)); persistent = true; }
    catch (_) { persistent = false; }
    $('#rsNbStorage').textContent = persistent ? 'Saved only on this device. Checks include their date; names are never sent to a server.' : 'Storage unavailable: this list lasts only until you close or reload the page.';
  }
  function renderNeighbors(focusIndex) {
    $('#rsNbList').innerHTML = neighbors.length ? neighbors.map((n, i) => '<div class="rs-nb"><label><input type="checkbox" data-i="' + i + '"' + (n.at ? ' checked' : '') + '><span><b>' + F.esc(n.name) + '</b><span class="muted">' + (n.at ? 'checked at ' + F.esc(/^\d{2}:\d{2}$/.test(n.at) ? n.at + ' (legacy check - date unknown; check again)' : new Date(n.at).toLocaleString()) : 'Not checked') + '</span></span></label><button class="btn" data-remove="' + i + '" aria-label="Remove ' + F.esc(n.name) + '">Remove</button></div>').join('') : '<p class="muted">Nobody yet. Add a name or flat number with their consent.</p>';
    $('#rsNbList').querySelectorAll('input').forEach(cb => cb.addEventListener('change', () => { neighbors[+cb.dataset.i].at = cb.checked ? new Date().toISOString() : null; saveNeighbors(); renderNeighbors(+cb.dataset.i); }));
    $('#rsNbList').querySelectorAll('[data-remove]').forEach(btn => btn.addEventListener('click', () => { neighbors.splice(+btn.dataset.remove, 1); saveNeighbors(); renderNeighbors(); $('#rsNbName').focus(); }));
    if (focusIndex != null) $('#rsNbList').querySelector('[data-i="' + focusIndex + '"]')?.focus();
  }
  function addNeighbor() {
    const name = $('#rsNbName').value.trim().slice(0, 80); if (!name) return;
    if (neighbors.length >= 50) { announce('Maximum 50 neighbors on this device.'); return; }
    neighbors.push({ name, at: null }); saveNeighbors(); $('#rsNbName').value = ''; renderNeighbors(); $('#rsNbName').focus();
  }
  function brief() {
    const s = snapshot();
    const lines = ['FROSTLINE SITREP - ' + new Date().toLocaleString(), 'Report location: ' + s.place + (validPos(s.lat, s.lon) ? ' (' + s.lat.toFixed(5) + ', ' + s.lon.toFixed(5) + ')' : ' - coordinates unavailable'), 'Location source: selected Radar location, NOT a live GPS fix.', ...weatherLines(s)];
    if (s.risk) { lines.push('Frostbite estimate on exposed skin: ' + (s.risk.frost ? s.risk.frost + ' min; approximate, not a guarantee' : 'no estimate flagged; cold injury is still possible')); lines.push('Key hazards: ' + (s.risk.factors?.join('; ') || 'none flagged')); }
    if (result && validPos(s.lat, s.lon) && dist(result.lat, result.lon, s.lat, s.lon) <= 0.1) {
      lines.push('Mapped places searched at ' + new Date(result.at).toLocaleString() + (result.cached ? ' - CACHED, may be stale' : '') + '; 10 km radius, straight-line distances.');
      ['hospital', 'fire_station', 'shelter', 'assembly_point'].forEach(type => { const h = result.items.find(x => x.type === type); if (h) lines.push('Closest returned mapped ' + TYPES[type][0].toLowerCase() + ': ' + h.name + ' (' + h.km.toFixed(1) + ' km), https://maps.google.com/?q=' + h.lat + ',' + h.lon); });
    } else lines.push('Nearby places not included: search near this Radar location first. Results for another location are never used.');
    const today = new Date().toDateString(), checked = neighbors.filter(n => n.at && new Date(n.at).toDateString() === today).length;
    lines.push('Neighbor checks today: ' + checked + '/' + neighbors.length + ' (local device list).', 'Mapped places are not verified open, heated, accessible or suitable for an emergency. Follow official guidance. This report is a draft, not a dispatch request.', SIGNATURE);
    return lines.join('\n');
  }
  function build() {
    const saved = F.load('number', '112'), num = NUMBERS.some(n => n[0] === saved) ? saved : '112';
    const stored = F.load('neighbors', []); neighbors = Array.isArray(stored) ? stored.filter(n => n && typeof n.name === 'string').slice(0, 50).map(n => ({ name: n.name.slice(0, 80), at: typeof n.at === 'string' && (/^\d{2}:\d{2}$/.test(n.at) || !isNaN(Date.parse(n.at))) ? n.at : null })) : [];
    root.innerHTML =
      '<div id="rsNotice" class="rs-notice muted" role="status" aria-live="polite"></div>' +
      '<div class="card"><h2>Emergency call</h2><div class="row"><select id="rsNum" aria-label="Emergency number">' + NUMBERS.map(n => '<option value="' + n[0] + '"' + (n[0] === num ? ' selected' : '') + '>' + n[1] + '</option>').join('') + '</select><a class="btn danger" id="rsCall" href="tel:' + num + '">Call ' + num + '</a></div><p class="muted">In a real emergency, call the local emergency number. For Italy, 112 is the general emergency number; 118 is medical emergency. Do not place emergency calls during a demo.</p></div>' +
      '<div class="card"><h2>SOS beacon</h2><p class="rs-warning">Photosensitivity warning: flashing light. Do not use flashing mode if you or anyone nearby is sensitive to it. Use steady light instead.</p><p class="muted">Screen SOS in Morse, optional sound and vibration. It does not send your location or contact rescuers. iPhone Safari does not support vibration.</p><div class="rs-options"><label><input type="checkbox" id="rsFlash"' + (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : ' checked') + '> Flash screen</label><label><input type="checkbox" id="rsSound" checked> Sound</label><label><input type="checkbox" id="rsVibrate" checked> Vibration if supported</label></div><button class="btn danger" id="rsSosBtn">Start SOS beacon</button></div>' +
      '<div class="card"><h2>Send my status</h2><p class="muted">GPS and Radar weather are labeled separately. Review the draft before sharing; nothing is sent automatically.</p><div class="row"><button class="btn ok" id="rsOk">I\'m OK</button><button class="btn danger" id="rsHelp">I need help</button></div><label class="rs-label" for="rsMsg">Status message (editable)</label><textarea id="rsMsg" placeholder="Your message will appear here"></textarea><div class="row" id="rsShareRow" hidden><button class="btn primary" id="rsShare">Share</button><a class="btn" id="rsWa" target="_blank" rel="noopener noreferrer">WhatsApp</a><button class="btn" id="rsCopy">Copy</button></div></div>' +
      '<div class="card"><h2>Find help nearby</h2><p class="muted">OpenStreetMap hospitals, fire stations, police, mapped weather shelters and assembly points. Mapped shelters are not necessarily heated or open. Distances are straight line, not travel distance.</p><div class="row"><button class="btn primary" id="rsNear">Near radar location</button><button class="btn" id="rsGps">Near me (GPS)</button></div><div id="rsMap" class="rs-map" hidden aria-label="Nearby mapped help"></div><div id="rsHelpList" aria-live="polite"></div><p class="muted">Places list saved on this device for up to 24 hours; cached results are marked. Map tiles and directions need internet. Availability must be verified with emergency services.</p></div>' +
      '<div class="card"><h2>Neighbor Watch</h2><p class="muted">Check on people who live alone when it is safe. Never enter danger to perform a check.</p><label class="rs-label" for="rsNbName">Name or flat number</label><div class="row"><input id="rsNbName" maxlength="80" placeholder="Name or flat number"><button class="btn" id="rsNbAdd">Add</button><button class="btn" id="rsNbReset">Reset checks</button></div><div id="rsNbList"></div><p class="muted" id="rsNbStorage"></p></div>' +
      '<div class="card"><h2>Responder brief</h2><p class="muted">Draft situation report for the selected Radar location. Search near that location first to include mapped facilities. Not an emergency dispatch system.</p><button class="btn primary" id="rsBrief">Generate brief</button><label class="rs-label" for="rsBriefTxt">Situation report</label><textarea id="rsBriefTxt" readonly hidden></textarea><button class="btn" id="rsBriefCopy" hidden>Copy brief</button></div>';
    $('#rsNum').addEventListener('change', e => { F.save('number', e.target.value); $('#rsCall').href = 'tel:' + e.target.value; $('#rsCall').textContent = 'Call ' + e.target.value; });
    $('#rsSosBtn').addEventListener('click', startSOS);
    $('#rsOk').addEventListener('click', () => prepareStatus('ok')); $('#rsHelp').addEventListener('click', () => prepareStatus('help'));
    $('#rsMsg').addEventListener('input', syncShare);
    $('#rsShare').addEventListener('click', async () => { const text = $('#rsMsg').value; if (!text.trim()) return; if (!navigator.share) return copy(text, $('#rsShare')); try { await navigator.share({ title: 'FROSTLINE status', text }); } catch (e) { if (e.name !== 'AbortError') { announce('Sharing unavailable; copying instead.'); await copy(text, $('#rsShare')); } } });
    $('#rsCopy').addEventListener('click', () => copy($('#rsMsg').value, $('#rsCopy')));
    $('#rsNear').addEventListener('click', () => startSearch(false)); $('#rsGps').addEventListener('click', () => startSearch(true));
    $('#rsNbAdd').addEventListener('click', addNeighbor); $('#rsNbName').addEventListener('keydown', e => { if (e.key === 'Enter') addNeighbor(); });
    $('#rsNbReset').addEventListener('click', () => { neighbors.forEach(n => { n.at = null; }); saveNeighbors(); renderNeighbors(); announce('Neighbor checks reset.'); });
    $('#rsBrief').addEventListener('click', () => { $('#rsBriefTxt').value = brief(); $('#rsBriefTxt').hidden = false; $('#rsBriefCopy').hidden = false; announce('Situation report ready. Review before sharing.'); });
    $('#rsBriefCopy').addEventListener('click', () => copy($('#rsBriefTxt').value, $('#rsBriefCopy')));
    renderNeighbors(); saveNeighbors();
  }
  F.register('respond', build);
})();
