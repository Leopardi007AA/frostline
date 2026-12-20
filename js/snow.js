/* FROSTLINE - living snow (owner: A). The snowfall gets heavier and faster when the real danger rises. */
(function () {
  const c = document.getElementById('snow');
  if (!c) return;
  const ctx = c.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, flakes = [], wind = 0;

  function size() { W = c.width = innerWidth; H = c.height = innerHeight; }
  addEventListener('resize', size); size();

  function make() {
    return { x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.3 + 0.6, s: Math.random() * 1.1 + 0.4, d: Math.random() * 6.28 };
  }
  function setIntensity(score, windKmh) {
    const n = reduce ? 12 : Math.round(40 + (score || 0) * 3.4);
    while (flakes.length < n) flakes.push(make());
    flakes.length = n;
    wind = Math.min(7, (windKmh || 0) / 10);
  }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const f of flakes) {
      f.y += f.s * (1 + wind * 0.25) + f.r * 0.25;
      f.d += 0.02;
      f.x += Math.sin(f.d) * 0.6 + wind * 0.55 * f.s;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      if (f.x > W + 5) f.x = -5;
      if (f.x < -5) f.x = W + 5;
      ctx.globalAlpha = 0.35 + f.r / 4;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }
  setIntensity(0, 0);
  tick();
  window.Frost.on('frost:update', d => {
    if (d && d.risk && d.weather) setIntensity(d.risk.score, d.weather.now.wind);
  });
})();
