/* FROSTLINE - Survive module (owner: C). A survival simulator with a warmth meter and a rank. */
(function () {
  const F = window.Frost;
  const root = document.getElementById('tab-survive');
  const SCEN = window.FrostScenarios || [];
  const START_WARMTH = 100, PENALTY = 34;
  let cur = null;

  const stars = n => '\u2605'.repeat(n) + '\u2606'.repeat(3 - n);
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function best() { return F.load('best', {}); }
  function totalStars() { const b = best(); return SCEN.reduce((s, sc) => s + (b[sc.id] || 0), 0); }
  function rank() {
    const max = SCEN.length * 3 || 1, ratio = totalStars() / max;
    if (ratio >= 1) return { name: 'Guardian', note: 'Perfect on every mission' };
    if (ratio >= 0.66) return { name: 'Ranger', note: 'Cool head in a crisis' };
    if (ratio >= 0.3) return { name: 'Scout', note: 'You know the basics' };
    return { name: 'Rookie', note: 'Play a mission to level up' };
  }

  function menu() {
    cur = null;
    const b = best(), r = rank();
    root.innerHTML =
      '<div class="card sv-rank"><div><span class="muted">Your rank</span><h2>' + r.name + '</h2><span class="muted">' + r.note + ' &middot; ' + totalStars() + '/' + (SCEN.length * 3) + ' stars</span></div></div>' +
      '<p class="muted" style="margin:0 2px 10px">Pick a mission. Every wrong choice makes you colder. Three mistakes and the cold wins. Works fully offline.</p>' +
      SCEN.map(s => '<div class="card sv-mission"><div class="sv-ico">' + s.icon + '</div><div class="sv-txt"><h3>' + F.esc(s.title) + '</h3><p class="muted">' + F.esc(s.tagline) + '</p><div class="sv-stars">' + stars(b[s.id] || 0) + '</div></div><button class="btn primary" data-id="' + s.id + '">Play</button></div>').join('');
    root.querySelectorAll('button[data-id]').forEach(btn => btn.addEventListener('click', () => start(btn.dataset.id)));
  }

  function start(id) {
    const sc = SCEN.find(s => s.id === id);
    cur = { sc: sc, i: 0, warmth: START_WARMTH, right: 0, locked: false, steps: sc.steps.map(st => ({ q: st.q, options: shuffle(st.options) })) };
    intro();
  }

  function intro() {
    root.innerHTML =
      '<div class="card sv-intro"><div class="sv-big">' + cur.sc.icon + '</div><h2>' + F.esc(cur.sc.title) + '</h2><p>' + F.esc(cur.sc.intro) + '</p>' +
      '<div class="row"><button class="btn primary" id="svGo">Start</button><button class="btn" id="svBack">Back</button></div></div>';
    root.querySelector('#svGo').addEventListener('click', question);
    root.querySelector('#svBack').addEventListener('click', menu);
  }

  function meter() {
    const w = Math.max(0, cur.warmth);
    const col = w > 60 ? '#4ade80' : w > 30 ? '#fb923c' : '#f43f5e';
    return '<div class="sv-meter"><span>Warmth</span><div class="sv-bar"><i style="width:' + w + '%;background:' + col + '"></i></div><b>' + w + '%</b></div>';
  }

  function question() {
    const st = cur.steps[cur.i];
    cur.locked = false;
    root.innerHTML =
      '<div class="card">' + meter() +
      '<p class="muted">Step ' + (cur.i + 1) + ' of ' + cur.steps.length + '</p>' +
      '<h2 class="sv-q">' + F.esc(st.q) + '</h2>' +
      st.options.map((o, k) => '<button class="sv-opt" data-k="' + k + '">' + F.esc(o.t) + '</button>').join('') +
      '<div id="svFb"></div></div>';
    root.querySelectorAll('.sv-opt').forEach(btn => btn.addEventListener('click', () => choose(+btn.dataset.k)));
  }

  function choose(k) {
    if (cur.locked) return;
    cur.locked = true;
    const st = cur.steps[cur.i], o = st.options[k];
    if (o.ok) cur.right++; else cur.warmth -= PENALTY;
    root.querySelectorAll('.sv-opt').forEach((btn, idx) => {
      const opt = st.options[idx];
      btn.disabled = true;
      if (opt.ok) btn.classList.add('good');
      else if (idx === k) btn.classList.add('bad');
    });
    const dead = cur.warmth <= 0, last = cur.i === cur.steps.length - 1;
    root.querySelector('.sv-meter').outerHTML = meter();
    root.querySelector('#svFb').innerHTML =
      '<div class="sv-fb ' + (o.ok ? 'good' : 'bad') + '"><b>' + (o.ok ? 'Correct!' : 'Not quite.') + '</b> ' + F.esc(o.why) + (o.ok ? '' : '<br><span class="muted">Best choice: ' + F.esc(st.options.find(x => x.ok).t) + '</span>') + '</div>' +
      '<button class="btn primary" id="svNext">' + (dead || last ? 'See result' : 'Next') + '</button>';
    root.querySelector('#svNext').addEventListener('click', () => { if (dead || last) finish(dead); else { cur.i++; question(); } });
  }

  function finish(dead) {
    const total = cur.steps.length;
    const n = dead ? 0 : (cur.right >= total ? 3 : cur.right >= total - 1 ? 2 : 1);
    const b = best(); if (n > (b[cur.sc.id] || 0)) { b[cur.sc.id] = n; F.save('best', b); }
    const title = dead ? 'The cold won this time' : n === 3 ? 'Perfect survival!' : 'You made it';
    const msg = dead ? 'In real life, early good decisions matter most. Read the lessons and try again.' : 'Warmth left: ' + cur.warmth + '%';
    const share = 'I scored ' + stars(n) + ' on "' + cur.sc.title + '" in FROSTLINE. Can you survive the winter?';
    root.innerHTML =
      '<div class="card sv-end ' + (dead ? 'dead' : 'win') + '"><div class="sv-big">' + (dead ? '\uD83E\uDD76' : '\uD83C\uDFC6') + '</div><h2>' + title + '</h2>' +
      '<div class="sv-stars big">' + stars(n) + '</div><p>' + msg + '</p>' +
      '<h3>What the experts say</h3><ul class="sv-less">' + cur.sc.lessons.map(l => '<li>' + F.esc(l) + '</li>').join('') + '</ul>' +
      '<p class="muted">Rank: <b>' + rank().name + '</b></p>' +
      '<div class="row"><button class="btn primary" id="svAgain">Play again</button><button class="btn" id="svMenu">All missions</button><button class="btn" id="svShare">Share</button></div></div>';
    root.querySelector('#svAgain').addEventListener('click', () => start(cur.sc.id));
    root.querySelector('#svMenu').addEventListener('click', menu);
    root.querySelector('#svShare').addEventListener('click', () => {
      if (navigator.share) navigator.share({ text: share }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(share).then(() => alert('Copied!'));
    });
  }

  F.register('survive', function () { if (SCEN.length) menu(); });
})();
