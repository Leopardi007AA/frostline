/* FROSTLINE - core (owner: A). Defines the shared "Frost" object and the tab navigation. */
window.Frost = {
  state: { lat: null, lon: null, place: '', weather: null, risk: null },
  mods: {},
  register(name, init) { this.mods[name] = init; },
  emit(name, detail) { document.dispatchEvent(new CustomEvent(name, { detail })); },
  on(name, fn) { document.addEventListener(name, e => fn(e.detail)); },
  esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  save(k, v) { try { localStorage.setItem('frost:' + k, JSON.stringify(v)); } catch (e) {} },
  load(k, d) {
    try { const v = localStorage.getItem('frost:' + k); return v === null ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
};
