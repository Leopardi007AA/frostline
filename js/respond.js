/* FROSTLINE - Respond module (owner: D). SOS beacon, status sharing, nearby help map, Neighbor Watch, responder brief. */
(function () {
  const F = window.Frost;
  const root = document.getElementById('tab-respond');

  // ---- D: you can edit these texts and numbers ----
  const NUMBERS = [['112', '112 - Europe / Italy'], ['911', '911 - USA / Canada'], ['999', '999 - United Kingdom'], ['000', '000 - Australia']];
  const SIGNATURE = 'Sent with FROSTLINE';

  let map = null, layer = null, helpers = [], sosOn = false, sosTimer = null, audio = null, wake = null;
  const $ = s => root.querySelector(s);
  const pad = n => String(n).padStart(2, '0');
  const clock = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };

  // ---------- SOS beacon ----------
  const U = 250; // one Morse unit in ms
  const seq = [];
  [[1, 1, 1], [3, 3, 3], [1, 1, 1]].forEach(letter => {
    letter.forEach(d => { seq.push([true, d * U]); seq.push([false, U]); });
    seq.push([false, 2 * U]);
  });
  seq.push([false, 4 * U]);

  function beep(on) {
    if (!audio) return;
    if (on) { audio.osc.frequency.value = 2600; audio.gain.gain.value = 0.9; }
    else audio.gain.gain.value = 0;
  }
  async function startSOS() {
    sosOn = true;
    const ov = document.createElement('div');
    ov.className = 'rs-sos'; ov.id = 'rsSos';
    ov.innerHTML = '<div class="rs-sos-msg"><b>SOS</b><span>Tap anywhere to stop</span></div>';
    ov.addEventListener('click', stopSOS);
    document.body.appendChild(ov);
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = new AC(), osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'square'; gain.gain.value = 0; osc.connect(gain); gain.connect(ctx.destination); osc.start();
        audio = { ctx: ctx, osc: osc, gain: gain };
      }
    } catch (e) {}
    try { if (navigator.wakeLock) wake = await navigator.wakeLock.request('screen'); } catch (e) {}
    let i = 0;
    (function step() {
      if (!sosOn) return;
      const s = seq[i % seq.length]; i++;
      ov.classList.toggle('on', s[0]);
      beep(s[0]);
      if (s[0] && navigator.vibrate) navigator.vibrate(s[1]);
      sosTimer = setTimeout(step, s[1]);
    })();
  }
  function stopSOS() {
    sosOn = false; clearTimeout(sosTimer);
    const ov = document.getElementById('rsSos'); if (ov) ov.remove();
    if (audio) { try { audio.osc.stop(); audio.ctx.close(); } catch (e) {} audio = null; }
    if (wake) { try { wake.release(); } catch (e) {} wake = null; }
    if (navigator.vibrate) navigator.vibrate(0);
  }

  // ---------- status sharing ----------
  function getPos() {
    return new Promise((res, rej) => {
      if (!navigator.geolocation) return rej(new Error('no geolocation'));
      navigator.geolocation.getCurrentPosition(p => res(p.coords), rej, { enableHighAccuracy: true, timeout: 12000 });
    });
  }
  async function statusText(kind) {
    let where = 'Location unavailable';
    try {
      const c = await getPos();
      where = 'Location: https://maps.google.com/?q=' + c.latitude.toFixed(5) + ',' + c.longitude.toFixed(5) + ' (accuracy ' + Math.round(c.accuracy) + ' m)';
    } catch (e) {}
    const r = F.state.risk, w = F.state.weather;
    const cond = r && w ? ' Conditions: ' + Math.round(w.now.temp) + ' C, wind chill ' + Math.round(r.wc) + ' C, danger ' + r.level.name + ' (' + r.score + '/100).' : '';
    const head = kind === 'ok' ? "I'm OK" : 'I NEED HELP';
    return head + ' [' + clock() + ']. ' + where + '.' + cond + ' ' + SIGNATURE;
  }
  async function prepareStatus(kind) {
    const box = $('#rsMsg');
    box.value = 'Getting your GPS position...';
    box.value = await statusText(kind);
    $('#rsShareRow').hidden = false;
  }

  // ---------- nearby help map ----------
  const TYPES = { hospital: ['Hospital', '#f43f5e'], fire_station: ['Fire station', '#fb923c'], police: ['Police', '#60a5fa'], shelter: ['Shelter', '#4ade80'], assembly_point: ['Assembly point', '#c084fc'] };
  const toRad = x => x * Math.PI / 180;
  function dist(a, b, c, d) {
    const R = 6371, dLat = toRad(c - a), dLon = toRad(d - b);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a)) * Math.cos(toRad(c)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  async function findHelp(lat, lon, label) {
    const out = $('#rsHelpList');
    if (!window.L) { out.innerHTML = '<p class="muted">The map library needs internet the first time.</p>'; return; }
    out.innerHTML = '<p class="muted">Searching around ' + F.esc(label) + '...</p>';
    $('#rsMap').hidden = false;
    if (!map) { map = L.map('rsMap'); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap contributors' }).addTo(map); }
    if (layer) layer.remove();
    layer = L.layerGroup().addTo(map);
    map.setView([lat, lon], 12); setTimeout(() => map.invalidateSize(), 150);
    L.circleMarker([lat, lon], { radius: 9, color: '#fff', fillColor: '#5cd6ff', fillOpacity: 1 }).addTo(layer).bindPopup('Search center');
    const q = '[out:json][timeout:25];(nwr["amenity"~"^(hospital|fire_station|police|shelter)$"](around:10000,' + lat + ',' + lon + ');nwr["emergency"="assembly_point"](around:10000,' + lat + ',' + lon + '););out center 80;';
    try {
      const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      helpers = j.elements.map(e => {
        const la = e.lat != null ? e.lat : e.center && e.center.lat, lo = e.lon != null ? e.lon : e.center && e.center.lon;
        const t = (e.tags && (e.tags.amenity === 'shelter' ? 'shelter' : e.tags.amenity || e.tags.emergency)) || 'shelter';
        return { name: (e.tags && e.tags.name) || (TYPES[t] ? TYPES[t][0] : 'Help point'), type: t, lat: la, lon: lo, km: la == null ? 999 : dist(lat, lon, la, lo) };
      }).filter(h => h.lat != null).sort((a, b) => a.km - b.km);
      helpers.slice(0, 40).forEach(h => {
        const col = (TYPES[h.type] || ['', '#4ade80'])[1];
        L.circleMarker([h.lat, h.lon], { radius: 7, color: '#06121f', weight: 1, fillColor: col, fillOpacity: 0.95 }).addTo(layer).bindPopup(F.esc(h.name) + '<br>' + (h.km).toFixed(1) + ' km');
      });
      if (!helpers.length) { out.innerHTML = '<p class="muted">No mapped help points within 10 km. Try another location.</p>'; return; }
      out.innerHTML = helpers.slice(0, 8).map(h =>
        '<div class="rs-help"><span class="rs-dot" style="background:' + (TYPES[h.type] || ['', '#4ade80'])[1] + '"></span><div><b>' + F.esc(h.name) + '</b><div class="muted">' + (TYPES[h.type] ? TYPES[h.type][0] : 'Help point') + ' &middot; ' + h.km.toFixed(1) + ' km</div></div>' +
        '<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + h.lat + ',' + h.lon + '">Go</a></div>').join('');
    } catch (e) {
      out.innerHTML = '<p class="muted">Could not load places (' + F.esc(e.message) + '). This feature needs internet.</p>';
    }
  }

  // ---------- Neighbor Watch ----------
  function renderNeighbors() {
    const list = F.load('neighbors', []);
    $('#rsNbList').innerHTML = list.length ? list.map((n, i) =>
      '<label class="rd-item rs-nb"><input type="checkbox" data-i="' + i + '"' + (n.at ? ' checked' : '') + '><span><b>' + F.esc(n.name) + '</b>' + (n.at ? ' <span class="muted">checked at ' + F.esc(n.at) + '</span>' : '') + '</span></label>').join('') : '<p class="muted">Nobody yet. Add elderly or vulnerable neighbors you want to check on.</p>';
    $('#rsNbList').querySelectorAll('input').forEach(cb => cb.addEventListener('change', () => {
      const l = F.load('neighbors', []); l[+cb.dataset.i].at = cb.checked ? clock() : null; F.save('neighbors', l); renderNeighbors();
    }));
  }

  // ---------- responder brief ----------
  function brief() {
    const r = F.state.risk, w = F.state.weather;
    if (!r || !w) return 'No weather data yet. Open the Radar tab first.';
    const n = w.now;
    const lines = [
      'FROSTLINE SITREP - ' + new Date().toLocaleString(),
      'Place: ' + F.state.place + ' (' + (+F.state.lat).toFixed(4) + ', ' + (+F.state.lon).toFixed(4) + ')',
      'Danger: ' + r.level.name + ' ' + r.score + '/100',
      'Temp ' + Math.round(n.temp) + ' C, wind chill ' + Math.round(r.wc) + ' C, wind ' + Math.round(n.wind) + ' km/h (gusts ' + Math.round(n.gust) + '), snow ' + (Math.round(n.snow * 10) / 10) + ' cm/h, visibility ' + (n.vis >= 10000 ? '10+ km' : Math.round(n.vis) + ' m'),
      'Frostbite on exposed skin: ' + (r.frost ? r.frost + ' min' : 'low risk'),
      r.factors.length ? 'Key hazards: ' + r.factors.join('; ') : 'Key hazards: none flagged'
    ];
    const hos = helpers.find(h => h.type === 'hospital'), fire = helpers.find(h => h.type === 'fire_station'), sh = helpers.find(h => h.type === 'shelter' || h.type === 'assembly_point');
    if (hos) lines.push('Nearest hospital: ' + hos.name + ' (' + hos.km.toFixed(1) + ' km)');
    if (fire) lines.push('Nearest fire station: ' + fire.name + ' (' + fire.km.toFixed(1) + ' km)');
    if (sh) lines.push('Nearest shelter/assembly point: ' + sh.name + ' (' + sh.km.toFixed(1) + ' km)');
    const nb = F.load('neighbors', []);
    if (nb.length) lines.push('Neighbor checks: ' + nb.filter(x => x.at).length + '/' + nb.length + ' done');
    lines.push(SIGNATURE);
    return lines.join('\n');
  }

  function copy(text, btn) {
    const done = () => { const o = btn.textContent; btn.textContent = 'Copied!'; setTimeout(() => btn.textContent = o, 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => alert(text)); else alert(text);
  }

  // ---------- build ----------
  function build() {
    const num = F.load('number', '112');
    root.innerHTML =
      '<div class="card"><h2>Emergency call</h2><div class="row"><select id="rsNum" aria-label="Emergency number">' + NUMBERS.map(n => '<option value="' + n[0] + '"' + (n[0] === num ? ' selected' : '') + '>' + n[1] + '</option>').join('') + '</select>' +
        '<a class="btn danger" id="rsCall" href="tel:' + num + '">Call ' + num + '</a></div><p class="muted">Calling is always the first step in a real emergency.</p></div>' +
      '<div class="card"><h2>SOS beacon</h2><p class="muted">Flashes the screen in Morse code (SOS), beeps and vibrates. Rescuers can spot it from far away at night. Warning: flashing light.</p><button class="btn danger" id="rsSosBtn">Start SOS beacon</button></div>' +
      '<div class="card"><h2>Send my status</h2><p class="muted">Creates a message with your GPS position and local conditions.</p>' +
        '<div class="row"><button class="btn ok" id="rsOk">I\'m OK</button><button class="btn danger" id="rsHelp">I need help</button></div>' +
        '<textarea id="rsMsg" placeholder="Your message will appear here"></textarea>' +
        '<div class="row" id="rsShareRow" hidden><button class="btn primary" id="rsShare">Share</button><a class="btn" id="rsWa" target="_blank" rel="noopener">WhatsApp</a><button class="btn" id="rsCopy">Copy</button></div></div>' +
      '<div class="card"><h2>Find help nearby</h2><p class="muted">Hospitals, fire stations, police and shelters from OpenStreetMap.</p>' +
        '<div class="row"><button class="btn primary" id="rsNear">Near radar location</button><button class="btn" id="rsGps">Near me (GPS)</button></div>' +
        '<div id="rsMap" class="rs-map" hidden></div><div id="rsHelpList"></div></div>' +
      '<div class="card"><h2>Neighbor Watch</h2><p class="muted">Cold is most dangerous for people who live alone. Keep a list and tick who you checked on.</p>' +
        '<div class="row"><input id="rsNbName" placeholder="Name or flat number" style="flex:1;min-width:140px"><button class="btn" id="rsNbAdd">Add</button></div><div id="rsNbList"></div></div>' +
      '<div class="card"><h2>Responder brief</h2><p class="muted">A one-tap situation report for firefighters, rescuers or the emergency operator.</p>' +
        '<button class="btn primary" id="rsBrief">Generate brief</button><textarea id="rsBriefTxt" readonly hidden></textarea><div class="row"><button class="btn" id="rsBriefCopy" hidden>Copy brief</button></div></div>';

    $('#rsNum').addEventListener('change', e => { F.save('number', e.target.value); $('#rsCall').href = 'tel:' + e.target.value; $('#rsCall').textContent = 'Call ' + e.target.value; });
    $('#rsSosBtn').addEventListener('click', startSOS);
    const msgReady = () => { const m = $('#rsMsg').value; $('#rsWa').href = 'https://wa.me/?text=' + encodeURIComponent(m); };
    $('#rsOk').addEventListener('click', async () => { await prepareStatus('ok'); msgReady(); });
    $('#rsHelp').addEventListener('click', async () => { await prepareStatus('help'); msgReady(); });
    $('#rsShare').addEventListener('click', () => { const m = $('#rsMsg').value; if (navigator.share) navigator.share({ text: m }).catch(() => {}); else copy(m, $('#rsShare')); });
    $('#rsCopy').addEventListener('click', () => copy($('#rsMsg').value, $('#rsCopy')));
    $('#rsNear').addEventListener('click', () => {
      if (F.state.lat == null) return alert('Open the Radar tab and pick a place first.');
      findHelp(F.state.lat, F.state.lon, F.state.place);
    });
    $('#rsGps').addEventListener('click', async () => {
      try { const c = await getPos(); findHelp(c.latitude, c.longitude, 'you'); } catch (e) { alert('Could not get your GPS position.'); }
    });
    $('#rsNbAdd').addEventListener('click', () => {
      const v = $('#rsNbName').value.trim(); if (!v) return;
      const l = F.load('neighbors', []); l.push({ name: v, at: null }); F.save('neighbors', l); $('#rsNbName').value = ''; renderNeighbors();
    });
    $('#rsBrief').addEventListener('click', () => {
      const t = $('#rsBriefTxt'); t.value = brief(); t.hidden = false; $('#rsBriefCopy').hidden = false;
    });
    $('#rsBriefCopy').addEventListener('click', () => copy($('#rsBriefTxt').value, $('#rsBriefCopy')));
    renderNeighbors();
  }

  F.register('respond', build);
})();
