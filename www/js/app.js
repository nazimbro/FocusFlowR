'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
/* Storage that survives blocked, missing or corrupted data */
const store = {
  get(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem('ff_' + key));
      if (v === null || Array.isArray(v) !== Array.isArray(fallback) || typeof v !== typeof fallback) return fallback;
      return Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : v;
    } catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem('ff_' + key, JSON.stringify(value)); } catch { /* storage unavailable */ } }
};
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const dayKey = d => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const daysAgo = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };

function route() {
  const id = $$('main section').some(s => '#' + s.id === location.hash) ? location.hash.slice(1) : 'timer';
  $$('main section').forEach(s => s.hidden = s.id !== id);
  $$('nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
addEventListener('hashchange', route);
addEventListener('DOMContentLoaded', () => {
  Settings.init(); Tasks.init(); SessionLog.init(); Stats.render(); Timer.init();
  route(); $('#year').textContent = new Date().getFullYear(); $('#loader').hidden = true;
});
/* Keep several open tabs consistent */
addEventListener('storage', () => location.reload());
