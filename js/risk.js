/* FROSTLINE - risk engine (owner: B). Pure functions, no browser needed. */
(function (root) {
  // Wind chill index (Environment Canada / US NWS formula). T in Celsius, V = wind in km/h.
  function windChill(T, V) {
    if (T > 10 || V <= 4.8) return T;
    const p = Math.pow(V, 0.16);
    return 13.12 + 0.6215 * T - 11.37 * p + 0.3965 * T * p;
  }

  // Time to frostbite on exposed skin (Environment Canada wind chill risk bands). Returns text or null.
  function frostbite(wc) {
    if (wc <= -55) return 'under 2';
    if (wc <= -48) return '2-5';
    if (wc <= -40) return '5-10';
    if (wc <= -28) return '10-30';
    return null;
  }

  const LEVELS = [
    { max: 19, name: 'CALM', color: '#4ade80' },
    { max: 39, name: 'WATCH', color: '#facc15' },
    { max: 59, name: 'WARNING', color: '#fb923c' },
    { max: 79, name: 'SEVERE', color: '#f43f5e' },
    { max: 100, name: 'EXTREME', color: '#c026d3' }
  ];
  function levelOf(score) { return LEVELS.find(l => score <= l.max) || LEVELS[LEVELS.length - 1]; }

  // p = { temp (C), wind (km/h), gust (km/h), snow (cm/h), code (WMO), vis (m) }
  function riskOf(p) {
    const wc = windChill(p.temp, p.wind);
    const factors = [];
    let s = 0;

    const cold = wc <= -40 ? 40 : wc <= -28 ? 32 : wc <= -15 ? 22 : wc <= -5 ? 12 : wc <= 0 ? 6 : 0;
    if (cold) factors.push('Wind chill ' + Math.round(wc) + ' C');
    s += cold;

    const sn = p.snow || 0;
    const snow = sn >= 2 ? 25 : sn >= 1 ? 18 : sn >= 0.3 ? 10 : sn > 0 ? 4 : 0;
    if (snow >= 10) factors.push('Heavy snowfall ' + (Math.round(sn * 10) / 10) + ' cm/h');
    s += snow;

    const g = p.gust || 0;
    const gust = g >= 80 ? 20 : g >= 60 ? 14 : g >= 40 ? 8 : g >= 25 ? 3 : 0;
    if (gust >= 8) factors.push('Gusts ' + Math.round(g) + ' km/h');
    s += gust;

    const ice = [56, 57, 66, 67].indexOf(p.code) >= 0 ? 15 : 0;
    if (ice) factors.push('Freezing rain / black ice');
    s += ice;

    const v = p.vis == null ? 10000 : p.vis;
    const vis = v < 200 ? 10 : v < 1000 ? 6 : 0;
    if (vis) factors.push('Visibility ' + Math.round(v) + ' m');
    s += vis;

    const score = Math.min(100, s);
    return { score: score, level: levelOf(score), wc: wc, frost: frostbite(wc), factors: factors };
  }

  const api = { windChill: windChill, frostbite: frostbite, riskOf: riskOf, levelOf: levelOf, LEVELS: LEVELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FrostRisk = api;
})(typeof window !== 'undefined' ? window : globalThis);
