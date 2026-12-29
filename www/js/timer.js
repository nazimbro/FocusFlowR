'use strict';
const NAMES = { focus: 'Focus', short: 'Short break', long: 'Long break' };
const Timer = {
  state: null,
  fresh(mode, cycle = 0) {
    const total = Settings.data[mode] * 60000;
    return { mode, cycle, total, left: total, end: 0 };
  },
  init() {
    const s = store.get('timer', {});
    this.state = NAMES[s.mode] && s.total > 0 && s.left >= 0 && s.left <= s.total ? s : this.fresh('focus');
    $('#startBtn').onclick = () => this.state.end ? this.pause() : this.start();
    $('#resetBtn').onclick = () => this.go(this.state.mode);
    $('#skipBtn').onclick = () => this.finish(false);
    $('#modes').onclick = e => { const m = e.target.dataset.mode; if (m && m !== this.state.mode) this.go(m); };
    $('#focusBtn').onclick = () => this.focusMode(!document.body.classList.contains('focus'));
    $('#fullBtn').onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(() => {});
    };
    addEventListener('keydown', e => { if (e.key === 'Escape') this.focusMode(false); });
    // A worker ticks reliably in background tabs; the interval is the fallback
    try {
      new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)']))).onmessage = () => this.tick();
    } catch { setInterval(() => this.tick(), 250); }
    this.tick(true); this.render();
  },
  focusMode(on) {
    document.body.classList.toggle('focus', on);
    $('#focusBtn').textContent = on ? 'Exit focus mode' : 'Focus mode';
    if (on) location.hash = 'timer';
  },
  start() {
    Settings.unlockAudio();
    this.state.end = Date.now() + this.state.left;
    this.save();
  },
  pause() {
    this.state.left = Math.max(0, this.state.end - Date.now());
    this.state.end = 0;
    this.save();
  },
  go(mode, cycle = this.state.cycle) { this.state = this.fresh(mode, cycle); this.save(); },
  save() { store.set('timer', this.state); this.render(); },
  settingsChanged() {
    const s = this.state;
    if (s && !s.end && s.left === s.total) this.go(s.mode);
    else if (s) this.render();
  },
  tick(restoring = false) {
    if (!this.state.end) return;
    this.state.left = Math.max(0, this.state.end - Date.now());
    if (this.state.left) this.render();
    else this.finish(true, restoring);
  },
  finish(completed, restoring = false) {
    const s = this.state, wasFocus = s.mode === 'focus', at = completed ? s.end : Date.now();
    const left = s.end ? Math.max(0, s.end - Date.now()) : s.left;
    const minutes = Math.round((completed ? s.total : s.total - left) / 60000);
    const task = wasFocus ? Tasks.active : null;
    if (completed || left < s.total) SessionLog.add({ at, task: task ? task.name : 'No task', type: NAMES[s.mode], minutes, status: completed ? 'Completed' : 'Skipped' });
    let cycle = s.cycle, next = 'focus';
    if (wasFocus) {
      if (completed) { cycle++; if (task) Tasks.addSession(task.id); }
      next = completed && cycle % Settings.data.every === 0 ? 'long' : 'short';
    }
    this.go(next, cycle);
    if (!completed) return;
    Settings.play();
    if (Settings.data.notify && window.Notification?.permission === 'granted') {
      try { new Notification('FocusFlow', { body: `${NAMES[s.mode]} finished. Next: ${NAMES[next]}.`, icon: 'favicon.svg' }); } catch { /* some mobile browsers */ }
    }
    if (!restoring && Settings.data[next === 'focus' ? 'autoFocus' : 'autoBreak']) this.start();
  },
  render() {
    const s = this.state, secs = Math.ceil(s.left / 1000), pct = Math.round((1 - s.left / s.total) * 100);
    const time = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
    const paused = !s.end && s.left < s.total;
    $('#clock').textContent = time;
    $('#percent').textContent = pct + '%';
    $('#arc').style.strokeDashoffset = 100 - (1 - s.left / s.total) * 100;
    const status = `${NAMES[s.mode]} ${s.end ? 'in progress' : paused ? 'paused' : 'ready'}`;
    if ($('#status').textContent !== status) $('#status').textContent = status;
    $('#cycle').textContent = `${s.cycle} focus sessions completed in this run`;
    $('#startBtn').textContent = s.end ? 'Pause' : paused ? 'Resume' : 'Start';
    $$('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === s.mode));
    document.title = `${time} ${NAMES[s.mode]} | FocusFlow`;
  }
};
