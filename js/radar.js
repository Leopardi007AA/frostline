/* FROSTLINE - Radar module (owner: B). Live weather -> danger score, frostbite clock, 48h timeline, kit list. */
(function () {
  const F = window.Frost, R = window.FrostRisk;
  if (!F || !R) return;

  // ---- Places you can pick. B: hometown preset added right under Fairbanks. ----
  const PRESETS = [
    { name: 'Fairbanks, Alaska (USA)', lat: 64.8378, lon: -147.7164 },
    { name: 'Milano (Italy)', lat: 45.4642, lon: 9.1900 }, // B: hometown preset
    { name: 'Chicago (USA)', lat: 41.8781, lon: -87.6298 },
    { name: 'Oymyakon (Russia)', lat: 63.4608, lon: 142.7858 },
    { name: 'Rome (Italy)', lat: 41.9028, lon: 12.4964 }
  ];

  // ---- Advice texts. B: rewritten in our own words (keep the quotes and commas). ----
  const ADVICE = {
    CALM: 'All clear. Layer up anyway and keep your phone charged.',
    WATCH: 'Things are getting rough. Charge your phone, fuel up and tell someone where you are going.',
    WARNING: 'Stay home if you can. If you must drive, put the winter kit in the car first.',
    SEVERE: 'Stay inside. Drive only if life depends on it, and check on elderly neighbors.',
    EXTREME: 'Deadly cold. Do not go out. Get shelter now and call emergency services if anyone is in danger.'
  };

  const root = document.getElementById('tab-radar');
  let wx = null, labOn = false, sourceLabel = '';

  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':00';
  const n1 = x => Math.round(x * 10) / 10;

  function wmo(c) {
    if (c === 0) return 'Clear sky';
    if (c <= 3) return 'Cloudy';
    if (c === 45 || c === 48) return 'Fog';
    if (c >= 51 && c <= 57) return c >= 56 ? 'Freezing drizzle' : 'Drizzle';
    if (c >= 61 && c <= 67) return c >= 66 ? 'Freezing rain' : 'Rain';
    if (c >= 71 && c <= 77) return 'Snow';
    if (c >= 80 && c <= 82) return 'Rain showers';
    if (c === 85 || c === 86) return 'Snow showers';
    if (c >= 95) return 'Thunderstorm';
    return 'Mixed';
  }

  // ---------- data ----------
  function normalize(j) {
    const c = j.current, h = j.hourly;
    const now = { time: c.time, temp: c.temperature_2m, wind: c.wind_speed_10m, gust: c.wind_gusts_10m == null ? c.wind_speed_10m : c.wind_gusts_10m, snow: c.snowfall || 0, code: c.weather_code, vis: c.visibility == null ? 10000 : c.visibility };
    let start = h.time.findIndex(t => t >= c.time.slice(0, 13) + ':00');
    if (start < 0) start = 0;
    const hours = [];
    for (let i = start; i < Math.min(start + 48, h.time.length); i++) {
      hours.push({ time: h.time[i], temp: h.temperature_2m[i], wind: h.wind_speed_10m[i], gust: h.wind_gusts_10m[i], snow: h.snowfall[i] || 0, code: h.weather_code[i], vis: h.visibility ? h.visibility[i] : 10000 });
    }
    return { now: now, hours: hours };
  }

  function demoWeather(t, w, sn, ice) {
    const base = new Date(); base.setMinutes(0, 0, 0);
    const hours = [];
    for (let i = 0; i < 48; i++) {
      const f = Math.exp(-Math.pow(i / 20, 2)); // storm peaks now, then eases
      const d = new Date(base.getTime() + i * 3600e3);
      const s = sn * f;
      hours.push({ time: iso(d), temp: t + (1 - f) * 5, wind: w * (0.4 + 0.6 * f), gust: w * 1.3 * (0.4 + 0.6 * f), snow: s, code: ice && f > 0.5 ? 66 : s > 0.2 ? 73 : 3, vis: s > 1 ? 400 : s > 0.2 ? 2500 : 10000 });
    }
    return { now: hours[0], hours: hours };
  }

  async function fetchWeather(lat, lon, place) {
    const key = lat.toFixed(2) + ',' + lon.toFixed(2);
    const vars = 'temperature_2m,wind_speed_10m,wind_gusts_10m,weather_code,snowfall,visibility';
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current=' + vars + '&hourly=' + vars + '&forecast_days=3&timezone=auto';
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = normalize(await r.json());
      const prev = F.load('wx', null);
      F.save('wx', { key: key, data: data, at: Date.now() });
      // B: the service worker can replay the last weather response when offline, so check the real connection state.
      if (!navigator.onLine) {
        const at = prev && prev.key === key ? prev.at : Date.now();
        apply(data, place, lat, lon, 'OFFLINE - last update ' + new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } else {
        apply(data, place, lat, lon, 'Live data from Open-Meteo');
      }
    } catch (e) {
      const cached = F.load('wx', null);
      if (cached && cached.key === key) {
        apply(cached.data, place, lat, lon, 'OFFLINE - last update ' + new Date(cached.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } else {
        root.querySelector('#rdHero').innerHTML = '<div class="card err"><h2>No data</h2><p>Could not load the forecast and nothing is saved for this place yet. Check your connection.</p></div>';
      }
    }
  }

  function apply(data, place, lat, lon, label) {
    wx = data; sourceLabel = label;
    const risk = R.riskOf(data.now);
    const hourly = data.hours.map(R.riskOf);
    F.state.lat = lat; F.state.lon = lon; F.state.place = place;
    F.state.weather = data; F.state.risk = risk;
    render(risk, hourly, place);
    F.emit('frost:update', { weather: data, risk: risk, place: place, lat: lat, lon: lon });
  }

  // ---------- kit list ----------
  function kitFor(hourly, hours) {
    const minWC = Math.min.apply(null, hourly.map(r => r.wc));
    const maxSnow = Math.max.apply(null, hours.map(h => h.snow));
    const maxGust = Math.max.apply(null, hours.map(h => h.gust));
    const ice = hours.some(h => [56, 57, 66, 67].indexOf(h.code) >= 0);
    const minVis = Math.min.apply(null, hours.map(h => h.vis == null ? 10000 : h.vis));
    const peak = Math.max.apply(null, hourly.map(r => r.score));
    const k = ['Phone fully charged + power bank', 'Flashlight with spare batteries', 'Water and high-energy snacks', 'Warm blankets or sleeping bag', 'First-aid kit and any medicines'];
    if (minWC <= -15) k.push('Insulated layers, hat, gloves and face cover (exposed skin freezes)', 'Chemical hand warmers');
    if (maxSnow >= 1) k.push('Shovel and ice scraper', 'Sand or cat litter for traction', 'Full tank of fuel');
    if (maxGust >= 60) k.push('Charge every device now: power cuts are likely', 'Secure loose objects outside');
    if (ice) k.push('Salt or ice melt, and avoid driving: black ice');
    if (minVis < 1000) k.push('Bright cloth for the car antenna, so rescuers can see you');
    if (peak >= 60) k.push('Check on elderly neighbors (see Neighbor Watch)', 'Know your nearest shelter (see Respond tab)');
    return k;
  }

  // ---------- drawing ----------
  function render(risk, hourly, place) {
    const now = wx.now, L = risk.level;
    const C = 2 * Math.PI * 54;
    const headline = risk.frost ? 'Exposed skin: frostbite possible in ' + risk.frost + ' min' : (risk.score < 20 ? 'No immediate cold danger' : 'Hazardous conditions building');

    root.querySelector('#rdHero').innerHTML =
      '<div class="rd-hero card" style="--lv:' + L.color + '">' +
        '<svg viewBox="0 0 120 120" class="rd-ring" role="img" aria-label="Danger score ' + risk.score + ' of 100">' +
          '<circle cx="60" cy="60" r="54" class="rd-track"/>' +
          '<circle cx="60" cy="60" r="54" class="rd-fill" stroke-dasharray="' + (risk.score / 100 * C).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 60 60)"/>' +
          '<text x="60" y="64" text-anchor="middle" class="rd-score">' + risk.score + '</text>' +
          '<text x="60" y="82" text-anchor="middle" class="rd-of">/ 100</text>' +
        '</svg>' +
        '<div class="rd-info">' +
          '<div class="rd-level">' + L.name + '</div>' +
          '<div class="rd-place">' + F.esc(place) + '</div>' +
          '<p class="rd-head">' + headline + '</p>' +
          '<p class="muted">' + ADVICE[L.name] + '</p>' +
          '<p class="muted">' + F.esc(sourceLabel) + '</p>' +
        '</div>' +
      '</div>';

    const vis = now.vis >= 10000 ? '10+ km' : (now.vis >= 1000 ? n1(now.vis / 1000) + ' km' : Math.round(now.vis) + ' m');
    const cards = [
      ['Temperature', n1(now.temp) + ' C'],
      ['Feels like (wind chill)', n1(risk.wc) + ' C'],
      ['Wind / gusts', Math.round(now.wind) + ' / ' + Math.round(now.gust) + ' km/h'],
      ['Snowfall', n1(now.snow) + ' cm/h'],
      ['Visibility', vis],
      ['Conditions', wmo(now.code)],
      ['Frostbite clock', risk.frost ? risk.frost + ' min' : 'Low risk']
    ];
    root.querySelector('#rdStats').innerHTML = cards.map(c => '<div class="rd-stat card"><span>' + c[0] + '</span><b>' + c[1] + '</b></div>').join('');

    // 48h timeline
    let peakI = 0;
    hourly.forEach((r, i) => { if (r.score > hourly[peakI].score) peakI = i; });
    const bw = 480 / hourly.length;
    let bars = '';
    hourly.forEach((r, i) => {
      const h = Math.max(4, r.score / 100 * 90);
      bars += '<rect x="' + (i * bw + 0.6).toFixed(1) + '" y="' + (100 - h).toFixed(1) + '" width="' + (bw - 1.2).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + r.level.color + '"' + (i === peakI ? ' stroke="#fff" stroke-width="1.5"' : '') + '/>';
      if (i % 6 === 0) bars += '<text x="' + (i * bw + 2).toFixed(1) + '" y="115" class="rd-tick">' + wx.hours[i].time.slice(11, 13) + 'h</text>';
    });
    const pk = hourly[peakI];
    root.querySelector('#rdTime').innerHTML =
      '<h2>Next 48 hours</h2>' +
      '<svg viewBox="0 0 480 120" class="rd-chart" role="img" aria-label="Danger forecast for the next 48 hours">' + bars + '</svg>' +
      '<p class="muted">Worst moment: ' + (peakI === 0 ? 'right now' : 'in ' + peakI + ' h (' + wx.hours[peakI].time.slice(11, 16) + ')') + ' &middot; <b style="color:' + pk.level.color + '">' + pk.level.name + '</b> (' + pk.score + '/100)' + (pk.factors.length ? ' &middot; ' + F.esc(pk.factors.join(', ')) : '') + '</p>';

    // kit
    const done = F.load('kit', {});
    root.querySelector('#rdKit').innerHTML = '<h2>Your kit for the next 48 hours</h2><p class="muted">Built from this forecast. Tick what you already have.</p>' +
      kitFor(hourly, wx.hours).map((t, i) => '<label class="rd-item"><input type="checkbox" data-k="' + F.esc(t) + '"' + (done[t] ? ' checked' : '') + '> <span>' + F.esc(t) + '</span></label>').join('');
    root.querySelectorAll('#rdKit input').forEach(cb => cb.addEventListener('change', () => {
      const d = F.load('kit', {}); d[cb.dataset.k] = cb.checked; F.save('kit', d);
    }));
  }

  // ---------- page skeleton ----------
  function build() {
    root.innerHTML =
      '<div class="card">' +
        '<div class="row">' +
          '<select id="rdPlace" aria-label="Location">' + PRESETS.map((p, i) => '<option value="' + i + '">' + F.esc(p.name) + '</option>').join('') + '<option value="custom">Custom place</option></select>' +
          '<button class="btn primary" id="rdGeo">Use my location</button>' +
        '</div>' +
        '<div class="row" style="margin-top:10px">' +
          '<input id="rdSearch" placeholder="Search a city..." aria-label="Search a city" style="flex:1;min-width:140px">' +
          '<button class="btn" id="rdGo">Go</button>' +
        '</div>' +
      '</div>' +
      '<div id="rdHero"><div class="card soon">Loading live weather...</div></div>' +
      '<div id="rdStats" class="grid"></div>' +
      '<div id="rdTime" class="card"></div>' +
      '<div id="rdKit" class="card"></div>' +
      '<details class="card rd-lab" id="rdLab"><summary><b>Storm Lab</b> - what if the storm hit your town?</summary>' +
        '<p class="muted">Move the sliders and watch the danger score, the frostbite clock and the snow react.</p>' +
        '<label>Temperature <b id="lbT">-25</b> C<input type="range" id="slT" min="-45" max="10" value="-25"></label>' +
        '<label>Wind <b id="lbW">50</b> km/h<input type="range" id="slW" min="0" max="120" value="50"></label>' +
        '<label>Snowfall <b id="lbS">2</b> cm/h<input type="range" id="slS" min="0" max="5" step="0.1" value="2"></label>' +
        '<label class="rd-chk"><input type="checkbox" id="slI"> Freezing rain / ice</label>' +
      '</details>';

    const sel = root.querySelector('#rdPlace');
    sel.addEventListener('change', () => {
      if (sel.value === 'custom') return;
      const p = PRESETS[+sel.value]; setLoc(p.lat, p.lon, p.name);
    });
    root.querySelector('#rdGeo').addEventListener('click', () => {
      if (!navigator.geolocation) return alert('Geolocation is not available on this device.');
      navigator.geolocation.getCurrentPosition(
        pos => { sel.value = 'custom'; setLoc(pos.coords.latitude, pos.coords.longitude, 'Your location'); },
        () => alert('Location permission denied. Pick a city instead.'),
        { enableHighAccuracy: true, timeout: 10000 });
    });
    const search = async () => {
      const q = root.querySelector('#rdSearch').value.trim();
      if (!q) return;
      try {
        const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + encodeURIComponent(q));
        const j = await r.json();
        if (!j.results || !j.results.length) return alert('City not found.');
        const c = j.results[0]; sel.value = 'custom';
        setLoc(c.latitude, c.longitude, c.name + (c.country ? ', ' + c.country : ''));
      } catch (e) { alert('Search needs an internet connection.'); }
    };
    root.querySelector('#rdGo').addEventListener('click', search);
    root.querySelector('#rdSearch').addEventListener('keydown', e => { if (e.key === 'Enter') search(); });

    const lab = root.querySelector('#rdLab');
    const sl = id => root.querySelector(id);
    function runLab() {
      const t = +sl('#slT').value, w = +sl('#slW').value, s = +sl('#slS').value, i = sl('#slI').checked;
      sl('#lbT').textContent = t; sl('#lbW').textContent = w; sl('#lbS').textContent = s;
      labOn = true;
      apply(demoWeather(t, w, s, i), 'Storm Lab (simulation)', F.state.lat, F.state.lon, 'SIMULATION - these are not real conditions');
    }
    ['#slT', '#slW', '#slS', '#slI'].forEach(id => sl(id).addEventListener('input', runLab));
    lab.addEventListener('toggle', () => { if (lab.open) runLab(); else if (labOn) { labOn = false; const l = F.load('loc', PRESETS[0]); setLoc(l.lat, l.lon, l.name || PRESETS[0].name); } });
  }

  function setLoc(lat, lon, name) {
    F.save('loc', { lat: lat, lon: lon, name: name });
    const lab = root.querySelector('#rdLab');
    if (lab && lab.open) { labOn = false; lab.open = false; }
    root.querySelector('#rdHero').innerHTML = '<div class="card soon">Loading live weather...</div>';
    fetchWeather(lat, lon, name);
  }

  F.register('radar', function () {
    build();
    const saved = F.load('loc', null);
    if (saved) {
      const idx = PRESETS.findIndex(p => p.name === saved.name);
      root.querySelector('#rdPlace').value = idx >= 0 ? String(idx) : 'custom';
      setLoc(saved.lat, saved.lon, saved.name);
    } else {
      setLoc(PRESETS[0].lat, PRESETS[0].lon, PRESETS[0].name);
    }
  });
})();
