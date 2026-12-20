/* ============================================================
   FROSTLINE · SURVIVE MODULE · ENGINE (ROLE C)
   ------------------------------------------------------------
   What it does:
   - Reads the missions from js/scenarios.js (window.FROSTLINE_SCENARIOS)
   - Thermometer + body heat bar (100%, minus 34% for every error)
   - 3 errors: The cold won this time.
   - Stars: 0 errors = 3 stars, 1 error = 2 stars, 2 errors = 1 star
   - Rank from the total stars: Rookie > Scout > Ranger > Guardian
   - Saves progress in the browser (localStorage). Works offline.
   - No external files, no CDN, no internet needed.

   How to use:
   - Load css/survive.css, js/scenarios.js and js/survive.js.
   - Add an empty container:  <div id="survive-root"></div>
     (or any element with data-role="survive").
     survive.js mounts itself inside it automatically.
   ============================================================ */

(function (window, document) {
  'use strict';

  var VERSION = '1.0.0';
  var STORAGE_KEY = 'frostline_survive_v1';
  var HEAT_LOSS = 34;
  var TEMP_RANGE = 15; // how many degrees the "feels like" value drops from 100% to 0% heat

  var RANK_NAMES = ['Rookie', 'Scout', 'Ranger', 'Guardian'];

  /* ---------------------------------------------- ICONS (inline SVG, offline) */
  var SVG_OPEN = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">';

  var ICONS = {
    snow: SVG_OPEN +
      '<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">' +
      '<path d="M32 8v48M11.3 20l41.4 24M11.3 44l41.4-24"/>' +
      '<path d="M32 8l-5 6M32 8l5 6M32 56l-5-6M32 56l5-6"/>' +
      '<path d="M11.3 20l7.4 1.7M11.3 20l1.7-7.4M52.7 44l-7.4-1.7M52.7 44l-1.7 7.4"/>' +
      '<path d="M11.3 44l1.7 7.4M11.3 44l7.4-1.7M52.7 20l-1.7-7.4M52.7 20l-7.4 1.7"/>' +
      '</g></svg>',
    car: SVG_OPEN +
      '<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M10 38l4-13c1-3 3-5 6-5h24c3 0 5 2 6 5l4 13"/>' +
      '<rect x="7" y="38" width="50" height="12" rx="4"/>' +
      '<circle cx="19" cy="50" r="5"/><circle cx="45" cy="50" r="5"/>' +
      '<path d="M14 38h36M24 21h16"/>' +
      '</g>' +
      '<g fill="currentColor"><circle cx="12" cy="14" r="1.6"/><circle cx="20" cy="8" r="1.6"/><circle cx="52" cy="12" r="1.6"/><circle cx="45" cy="6" r="1.4"/><circle cx="58" cy="24" r="1.4"/><circle cx="7" cy="26" r="1.4"/></g></svg>',
    house: SVG_OPEN +
      '<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M10 30L32 12l22 18"/><path d="M16 26v26h32V26"/>' +
      '<path d="M27 52V38h10v14"/></g>' +
      '<path d="M46 14l-4-6 8 2-4-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    mountain: SVG_OPEN +
      '<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M6 50l16-28 9 14 5-8 22 22z"/>' +
      '<path d="M18 28l4 4 4-4"/></g>' +
      '<g fill="currentColor"><circle cx="50" cy="12" r="1.6"/><circle cx="56" cy="20" r="1.3"/><circle cx="44" cy="20" r="1.3"/></g></svg>',
    compass: SVG_OPEN +
      '<circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3.2"/>' +
      '<path d="M40 24l-6 12-12 6 6-12z" fill="currentColor"/></svg>',
    shield: SVG_OPEN +
      '<path d="M32 7l21 7v16c0 13-9 22-21 27C20 52 11 43 11 30V14z" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' +
      '<path d="M32 18v22M22.5 24l19 10M22.5 34l19-10"/></g></svg>',
    flakeBroken: SVG_OPEN +
      '<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">' +
      '<path d="M32 10v18M32 44v10M12 22l14 8M50 42l6 4M52 22l-14 8M12 42l14-8"/>' +
      '<path d="M32 28l-4 4 5 4-3 4 4 4"/></g></svg>'
  };

  var RANK_ICON = { Rookie: 'snow', Scout: 'compass', Ranger: 'mountain', Guardian: 'shield' };

  /* ---------------------------------------------- STATE */
  var root = null;
  var progress = loadProgress();
  var game = null;       // active mission state
  var lastRank = null;   // rank at the start of the mission
  var timers = [];

  function scenarios() {
    var list = window.FROSTLINE_SCENARIOS;
    return Array.isArray(list) ? list : [];
  }

  function maxStars() { return scenarios().length * 3; }

  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (data && data.best && typeof data.best === 'object') return { best: data.best };
    } catch (e) { /* private mode or bad JSON: start fresh */ }
    return { best: {} };
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ best: progress.best, updated: Date.now() }));
    } catch (e) { /* storage not available: game still works, progress is not saved */ }
  }

  function totalStars() {
    var sum = 0;
    Object.keys(progress.best).forEach(function (id) {
      var s = parseInt(progress.best[id], 10) || 0;
      sum += Math.max(0, Math.min(3, s));
    });
    return sum;
  }

  function rankThresholds() {
    var max = Math.max(3, maxStars());
    return [0, Math.max(1, Math.round(max / 3)), Math.max(2, Math.round((2 * max) / 3)), max];
  }

  function rankFor(stars) {
    var t = rankThresholds();
    var idx = 0;
    for (var i = 0; i < t.length; i++) { if (stars >= t[i]) idx = i; }
    return idx;
  }

  /* ---------------------------------------------- HELPERS */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clearTimers() {
    timers.forEach(function (t) { window.clearTimeout(t); });
    timers = [];
  }

  function later(fn, ms) { timers.push(window.setTimeout(fn, ms)); }

  function starRow(stars, big) {
    var out = '<span class="sv-stars' + (big ? ' sv-stars-big' : '') + '" aria-label="' + stars + ' of 3 stars">';
    for (var i = 0; i < 3; i++) {
      out += '<span class="sv-star' + (i < stars ? ' on' : '') + '" style="--i:' + i + '">\u2605</span>';
    }
    return out + '</span>';
  }

  function heatColor(heat) {
    if (heat > 66) return '#5ef0c0';
    if (heat > 33) return '#ffc857';
    return '#ff5d73';
  }

  function feelsLike(base, heat) {
    return Math.round(base - (1 - heat / 100) * TEMP_RANGE);
  }

  function snowLayer() {
    var out = '<div class="sv-snow" aria-hidden="true">';
    for (var i = 0; i < 16; i++) {
      var size = 2 + Math.round(Math.random() * 4);
      var left = Math.round(Math.random() * 100);
      var dur = 7 + Math.round(Math.random() * 9);
      var delay = -Math.round(Math.random() * 16);
      var op = (0.14 + Math.random() * 0.36).toFixed(2);
      out += '<i style="width:' + size + 'px;height:' + size + 'px;left:' + left + '%;opacity:' + op +
        ';animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>';
    }
    return out + '</div>';
  }

  function mountTarget() {
    return document.querySelector('#survive-root') ||
      document.querySelector('[data-role="survive"]') ||
      document.querySelector('#tab-survive') ||
      document.querySelector('#survive');
  }

  /* Inside the FROSTLINE app shell (#tab-survive in <main>, header .top and
     fixed nav .bottom), fit the module to the visible phone area. */
  function fitShell() {
    if (!root || !root.parentElement || !root.parentElement.matches('main')) return;
    var top = document.querySelector('.top');
    var nav = document.querySelector('.bottom');
    if (!top || !nav) return;
    var box = root.getBoundingClientRect();
    if (!box.height && !box.top) return; // tab hidden, keep current size
    var h = nav.getBoundingClientRect().top - box.top - 4;
    root.style.height = root.style.minHeight = Math.max(380, Math.round(h)) + "px";
  }

  /* ---------------------------------------------- VIEW: HOME */
  function viewHome(enterClass) {
    var list = scenarios();
    var stars = totalStars();
    var r = rankFor(stars);
    var t = rankThresholds();
    var nextAt = r < RANK_NAMES.length - 1 ? t[r + 1] : null;
    var segStart = t[r];
    var segEnd = nextAt || Math.max(segStart, stars);
    var segPct = nextAt ? Math.min(100, Math.round(((stars - segStart) / Math.max(1, segEnd - segStart)) * 100)) : 100;

    var html = '<div class="sv-view sv-home ' + (enterClass || '') + '">' + snowLayer() +
      '<div class="sv-rankcard">' +
        '<div class="sv-rankbadge sv-rank-' + RANK_NAMES[r].toLowerCase() + '">' + ICONS[RANK_ICON[RANK_NAMES[r]]] + '</div>' +
        '<div class="sv-rankinfo">' +
          '<div class="sv-ranklabel">Your rank</div>' +
          '<div class="sv-rankname" id="sv-rank-name">' + RANK_NAMES[r] + '</div>' +
          '<div class="sv-rankbar"><i style="width:' + segPct + '%"></i></div>' +
          '<div class="sv-rankhint">' + (nextAt ?
            '<b>' + stars + '</b> / ' + maxStars() + ' stars &middot; next rank ' + RANK_NAMES[r + 1] + ' at ' + nextAt :
            '<b>' + stars + '</b> stars &middot; top rank reached') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sv-head">' +
        '<h2 class="sv-h1">Survive the cold</h2>' +
        '<p class="sv-sub">Make the right move before the heat runs out. Advice checked with CDC, Ready.gov and the American Red Cross.</p>' +
      '</div>' +
      '<div class="sv-missions" role="list">';

    if (!list.length) {
      html += '<div class="sv-empty">Missions not found. Check that js/scenarios.js is loaded.</div>';
    }

    list.forEach(function (m, idx) {
      var best = Math.max(0, Math.min(3, parseInt(progress.best[m.id], 10) || 0));
      html += '<div class="sv-mission" role="listitem" style="--d:' + (idx * 70) + 'ms">' +
        '<div class="sv-micon">' + (ICONS[m.icon] || ICONS.snow) + '</div>' +
        '<div class="sv-mbody">' +
          '<div class="sv-mtitle">' + esc(m.title) + '</div>' +
          '<div class="sv-mplace">' + esc(m.place) + '</div>' +
          starRow(best, false) +
        '</div>' +
        '<button type="button" class="sv-btn sv-btn-play" data-play="' + idx + '">' +
          (best ? 'Replay' : 'Play') + '</button>' +
      '</div>';
    });

    html += '</div>' +
      '<p class="sv-tip">3 steps &middot; 3 answers &middot; each mistake costs ' + HEAT_LOSS + '% of your body heat</p>' +
    '</div>';

    render(html);

    root.querySelectorAll('[data-play]').forEach(function (btn) {
      btn.addEventListener('click', function () { openMission(parseInt(btn.getAttribute('data-play'), 10)); });
    });
  }

  /* ---------------------------------------------- VIEW: INTRO */
  function viewIntro() {
    var m = game.mission;
    var html = '<div class="sv-view sv-intro sv-enter">' + snowLayer() +
      '<button type="button" class="sv-back sv-back-float" data-home aria-label="Back to missions">' +
        '<span aria-hidden="true">\u2190</span> Missions</button>' +
      '<div class="sv-introcard">' +
        '<div class="sv-introicon">' + (ICONS[m.icon] || ICONS.snow) + '</div>' +
        '<div class="sv-kicker">Mission ' + (game.index + 1) + ' of ' + scenarios().length + '</div>' +
        '<h2 class="sv-h1">' + esc(m.title) + '</h2>' +
        '<div class="sv-place">' + esc(m.place) + ' &middot; ' + feelsLike(m.feelsLike, 100) + ' \u00B0C</div>' +
        '<div class="sv-story">' + m.intro.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
        '<button type="button" class="sv-btn sv-btn-main" data-start>Start</button>' +
      '</div>' +
    '</div>';
    render(html);
    root.querySelector('[data-start]').addEventListener('click', startPlay);
    root.querySelector('[data-home]').addEventListener('click', goHome);
  }

  /* ---------------------------------------------- VIEW: PLAY */
  function viewPlay(enter) {
    var m = game.mission;
    var step = m.steps[game.step];
    var total = m.steps.length;
    var hc = heatColor(game.heat);
    var temp = feelsLike(m.feelsLike, game.heat);

    var dots = '';
    for (var i = 0; i < total; i++) {
      dots += '<i class="' + (i < game.step ? 'done' : (i === game.step ? 'on' : '')) + '"></i>';
    }

    var answers = '';
    var keys = ['A', 'B', 'C'];
    step.answers.forEach(function (a, i) {
      answers += '<button type="button" class="sv-ans" data-ans="' + i + '">' +
        '<span class="sv-key">' + keys[i] + '</span><span class="sv-atxt">' + esc(a) + '</span></button>';
    });

    var mercury = Math.max(0, Math.min(100, game.heat));

    var html = '<div class="sv-view sv-play ' + (enter ? 'sv-enter' : '') + '">' +
      '<div class="sv-gtop">' +
        '<button type="button" class="sv-back" data-home aria-label="Back to missions"><span aria-hidden="true">\u2190</span></button>' +
        '<div class="sv-gtitle">' + esc(m.title) + '</div>' +
        '<div class="sv-stepnum">Step ' + (game.step + 1) + '/' + total + '</div>' +
      '</div>' +
      '<div class="sv-dots">' + dots + '</div>' +
      '<div class="sv-stage">' +
        '<div class="sv-thermo" aria-hidden="true">' +
          '<div class="sv-tube"><div class="sv-mercury" id="sv-mercury" style="height:' + mercury + '%;background:' + hc + '"></div></div>' +
          '<div class="sv-bulb" style="background:' + hc + '"></div>' +
          '<div class="sv-temp"><b id="sv-temp">' + temp + '</b><span>\u00B0C</span></div>' +
          '<div class="sv-templabel">feels like</div>' +
        '</div>' +
        '<div class="sv-panel">' +
          '<div class="sv-heat">' +
            '<div class="sv-heatrow"><span>Body heat</span><b id="sv-heatval" style="color:' + hc + '">' + Math.round(game.heat) + '%</b></div>' +
            '<div class="sv-heatbar"><i id="sv-heatbar" style="width:' + mercury + '%;background:' + hc + '"></i></div>' +
          '</div>' +
          '<div class="sv-qcard">' +
            '<div class="sv-q">' + esc(step.q) + '</div>' +
            '<div class="sv-answers" id="sv-answers">' + answers + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sv-sheet" id="sv-sheet" aria-live="polite" hidden></div>' +
    '</div>';

    render(html);

    root.querySelectorAll('[data-home]').forEach(function (b) { b.addEventListener('click', goHome); });
    root.querySelectorAll('[data-ans]').forEach(function (b) {
      b.addEventListener('click', function () { chooseAnswer(parseInt(b.getAttribute('data-ans'), 10)); });
    });
  }

  /* ---------------------------------------------- GAME LOGIC */
  function openMission(index) {
    var list = scenarios();
    var m = list[index];
    if (!m) return;
    clearTimers();
    game = { index: index, mission: m, step: 0, heat: 100, errors: 0, answered: false };
    lastRank = rankFor(totalStars());
    viewIntro();
  }

  function startPlay() {
    game.step = 0; game.heat = 100; game.errors = 0; game.answered = false;
    viewPlay(true);
  }

  function chooseAnswer(i) {
    if (!game || game.answered) return;
    game.answered = true;

    var step = game.mission.steps[game.step];
    var isRight = i === step.correct;
    var isLast = game.step === game.mission.steps.length - 1;

    root.querySelectorAll('[data-ans]').forEach(function (b) {
      var idx = parseInt(b.getAttribute('data-ans'), 10);
      b.disabled = true;
      if (idx === step.correct) b.classList.add('ok');
      else if (idx === i) b.classList.add('bad');
    });

    if (isRight) {
      var okBtn = root.querySelector('[data-ans="' + i + '"]');
      if (okBtn) okBtn.classList.add('pop');
    } else {
      game.errors += 1;
      game.heat = Math.max(0, game.heat - HEAT_LOSS);
      var stage = root.querySelector('.sv-stage');
      if (stage) { stage.classList.add('shake'); later(function () { stage.classList.remove('shake'); }, 520); }
      updateHeat();
    }

    var sheet = root.querySelector('#sv-sheet');
    if (!sheet) return;

    var frozen = game.heat <= 0;
    var btnLabel = frozen ? 'See what happened' : (isLast ? 'Finish' : 'Next');

    sheet.innerHTML =
      '<div class="sv-fb ' + (isRight ? 'right' : 'wrong') + '">' +
        '<div class="sv-fbhead">' +
          '<span class="sv-fbicon" aria-hidden="true">' + (isRight ? '\u2713' : '\u2715') + '</span>' +
          '<span class="sv-fbtitle">' + (isRight ? 'Right move!' : 'Wrong move &middot; \u2212' + HEAT_LOSS + '% heat') + '</span>' +
        '</div>' +
        '<p class="sv-fbwhy">' + esc(step.why) + '</p>' +
        '<div class="sv-src">Source: ' + esc(step.source) + '</div>' +
        '<button type="button" class="sv-btn sv-btn-main" id="sv-next">' + btnLabel + '</button>' +
      '</div>';

    sheet.hidden = false;
    // force reflow so the slide-up transition runs
    void sheet.offsetWidth;
    sheet.classList.add('up');

    sheet.querySelector('#sv-next').addEventListener('click', function () {
      sheet.classList.remove('up');
      sheet.hidden = true;
      if (frozen) { viewLose(); return; }
      if (isLast) { viewWin(); return; }
      game.step += 1;
      game.answered = false;
      viewPlay(false);
      var card = root.querySelector('.sv-qcard');
      if (card) { card.classList.add('sv-swap'); }
    });
  }

  function updateHeat() {
    var hc = heatColor(game.heat);
    var mercury = root.querySelector('#sv-mercury');
    var heatbar = root.querySelector('#sv-heatbar');
    var heatval = root.querySelector('#sv-heatval');
    var tempEl = root.querySelector('#sv-temp');
    if (mercury) { mercury.style.height = game.heat + '%'; mercury.style.background = hc; }
    if (heatbar) { heatbar.style.width = game.heat + '%'; heatbar.style.background = hc; }
    if (heatval) { heatval.textContent = Math.round(game.heat) + '%'; heatval.style.color = hc; }
    if (tempEl) tempEl.textContent = feelsLike(game.mission.feelsLike, game.heat);
    var bulb = root.querySelector('.sv-bulb');
    if (bulb) bulb.style.background = hc;
  }

  /* ---------------------------------------------- VIEW: LOSE */
  function viewLose() {
    var m = game.mission;
    var html = '<div class="sv-view sv-end sv-lose sv-enter">' + snowLayer() +
      '<div class="sv-endicon">' + ICONS.flakeBroken + '</div>' +
      '<h2 class="sv-h1">The cold won this time.</h2>' +
      '<p class="sv-endtxt">Three wrong moves, ' + HEAT_LOSS + '% of your heat each. Your body heat is gone.</p>' +
      '<div class="sv-endstats"><span>Mistakes</span><b>' + game.errors + ' / 3</b></div>' +
      expertsBlock(m) +
      '<div class="sv-endbtns">' +
        '<button type="button" class="sv-btn sv-btn-main" data-retry>Try again</button>' +
        '<button type="button" class="sv-btn sv-btn-ghost" data-home>Back to missions</button>' +
      '</div>' +
    '</div>';
    render(html);
    wireEnd();
  }

  /* ---------------------------------------------- VIEW: WIN */
  function viewWin() {
    var m = game.mission;
    var stars = Math.max(1, 3 - game.errors);
    var before = lastRank == null ? rankFor(totalStars()) : lastRank;
    var prevBest = parseInt(progress.best[m.id], 10) || 0;
    if (stars > prevBest) { progress.best[m.id] = stars; saveProgress(); }
    var after = rankFor(totalStars());
    var isNewBest = stars > prevBest;

    var rankHtml = '';
    if (after > before) {
      rankHtml = '<div class="sv-rankup">' +
        '<div class="sv-rankbadge sm sv-rank-' + RANK_NAMES[after].toLowerCase() + '">' + ICONS[RANK_ICON[RANK_NAMES[after]]] + '</div>' +
        '<div><div class="sv-ranklabel">New rank</div><div class="sv-rankname">' + RANK_NAMES[after] + '</div></div>' +
      '</div>';
    }

    var html = '<div class="sv-view sv-end sv-win sv-enter">' + snowLayer() +
      '<div class="sv-endicon sv-endicon-win">' + (ICONS[m.icon] || ICONS.snow) + '</div>' +
      '<h2 class="sv-h1">You survived!</h2>' +
      '<div class="sv-bigstars">' + starRow(stars, true) + '</div>' +
      '<p class="sv-endtxt">' + (game.errors === 0 ?
        'Perfect run. You made every right move.' :
        (game.errors === 1 ? 'One wrong move. Read the tip below and try for 3 stars.' : 'Two wrong moves. You made it, but the tips below will help.')) +
        (isNewBest ? ' New personal best.' : '') + '</p>' +
      rankHtml +
      expertsBlock(m) +
      '<div class="sv-endbtns">' +
        '<button type="button" class="sv-btn sv-btn-main" data-retry>' + (stars < 3 ? 'Try for 3 stars' : 'Play again') + '</button>' +
        '<button type="button" class="sv-btn sv-btn-ghost" data-home>Back to missions</button>' +
      '</div>' +
    '</div>';
    render(html);
    wireEnd();
  }

  function expertsBlock(m) {
    if (!m.experts || !m.experts.length) return '';
    var items = m.experts.map(function (e) {
      return '<li><p>' + esc(e.text) + '</p><span>' + esc(e.source) + '</span></li>';
    }).join('');
    return '<div class="sv-experts"><div class="sv-experts-h">What the experts say</div><ul>' + items + '</ul></div>';
  }

  function wireEnd() {
    root.querySelectorAll('[data-retry]').forEach(function (b) { b.addEventListener('click', startPlay); });
    root.querySelectorAll('[data-home]').forEach(function (b) { b.addEventListener('click', goHome); });
    var view = root.querySelector('.sv-view');
    if (view) view.scrollTop = 0;
  }

  function goHome() {
    clearTimers();
    game = null;
    viewHome('sv-enter');
  }

  /* ---------------------------------------------- RENDER */
  function render(html) {
    clearTimers();
    root.innerHTML = html;
    var view = root.querySelector('.sv-view');
    if (view) view.scrollTop = 0;
  }

  /* ---------------------------------------------- PUBLIC API */
  function mount(target) {
    root = typeof target === 'string' ? document.querySelector(target) : target;
    if (!root) return false;
    root.classList.add('sv');
    if (!root.hasAttribute('data-sv-fitted')) {
      root.setAttribute('data-sv-fitted', '1');
      window.addEventListener('resize', fitShell);
      window.addEventListener('orientationchange', fitShell);
      document.addEventListener('frost:tab', function (e) {
        if (e.detail === 'survive') fitShell();
      });
    }
    fitShell();
    goHome();
    return true;
  }

  function reset() {
    progress = { best: {} };
    saveProgress();
    goHome();
  }

  window.FrostlineSurvive = {
    version: VERSION,
    mount: mount,
    reset: reset,
    getStars: totalStars,
    getRank: function () { return RANK_NAMES[rankFor(totalStars())]; },
    storageKey: STORAGE_KEY
  };

  function autoMount() {
    var el = mountTarget();
    if (el && !el.classList.contains('sv')) mount(el);
  }

  // Mount right away when the container is already in the page (the FROSTLINE
  // shell runs boot.js during parsing and checks for empty tabs), otherwise
  // wait for the DOM.
  if (mountTarget()) {
    autoMount();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  }

})(window, document);
