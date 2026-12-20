/* FROSTLINE - boot (owner: A). Starts every module safely: one broken module never kills the app. */
(function () {
  const F = window.Frost;

  // Tabs
  const tabs = document.querySelectorAll('.tab');
  const buttons = document.querySelectorAll('.bottom button');
  function show(name) {
    tabs.forEach(t => t.classList.toggle('active', t.id === 'tab-' + name));
    buttons.forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
    F.emit('frost:tab', name);
  }
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
  const start = (location.hash || '#radar').slice(1);
  if (document.getElementById('tab-' + start)) show(start);

  // Start modules
  Object.keys(F.mods).forEach(name => {
    try { F.mods[name](); }
    catch (err) {
      console.error('Module ' + name + ' crashed', err);
      const el = document.getElementById('tab-' + name);
      if (el) el.innerHTML = '<div class="card err"><h2>Module "' + name + '" has an error</h2><p>' + F.esc(err.message) + '</p><p class="muted">Open the browser console (F12) for details.</p></div>';
    }
  });
  // Modules that are not uploaded yet
  ['radar', 'survive', 'respond'].forEach(name => {
    const el = document.getElementById('tab-' + name);
    if (el && !el.innerHTML.trim()) el.innerHTML = '<div class="card soon"><h2>Module under construction</h2><p>The ' + name + ' module has not been uploaded yet.</p></div>';
  });

  // Online / offline badge
  const badge = document.getElementById('netBadge');
  function net() {
    const on = navigator.onLine;
    badge.textContent = on ? 'online' : 'offline mode';
    badge.className = 'badge ' + (on ? 'online' : 'offline');
  }
  addEventListener('online', net); addEventListener('offline', net); net();

  // Offline support (PWA)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
