'use strict';
const DEFAULTS = { focus: 25, short: 5, long: 15, every: 4, goal: 120, sound: 'bell', volume: 70, theme: 'dark', autoBreak: false, autoFocus: false, notify: false };
let audio;
const Settings = {
  data: { ...DEFAULTS, ...store.get('settings', {}) },
  init() {
    const form = $('#settingsForm');
    this.fill();
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('change', async e => {
      const el = e.target;
      if (el.type === 'number' && !el.checkValidity() || el.value === '') { el.reportValidity(); return this.fill(); }
      let value = el.type === 'checkbox' ? el.checked : ['number', 'range'].includes(el.type) ? Math.round(+el.value) : el.value;
      if (el.name === 'notify' && value) {
        value = 'Notification' in window && await Notification.requestPermission() === 'granted';
        el.checked = value;
        if (!value) alert('Notifications are blocked or unsupported in this browser.');
      }
      this.save({ [el.name]: value });
    });
    $('#testBtn').onclick = () => this.play();
    $('#defaultsBtn').onclick = () => { this.save(DEFAULTS); this.fill(); };
    $('#themeBtn').onclick = () => { this.save({ theme: this.data.theme === 'dark' ? 'light' : 'dark' }); this.fill(); };
  },
  fill() {
    for (const el of $('#settingsForm').elements) if (el.name) el[el.type === 'checkbox' ? 'checked' : 'value'] = this.data[el.name];
    document.documentElement.dataset.theme = this.data.theme;
  },
  save(patch) {
    Object.assign(this.data, patch);
    store.set('settings', this.data);
    document.documentElement.dataset.theme = this.data.theme;
    Timer.settingsChanged(); Stats.render();
  },
  unlockAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio ||= new Ctx();
    audio.resume();
  },
  /* Each sound is [waveform, note frequencies, seconds between notes] */
  play() {
    const sounds = { bell: ['sine', [880, 660], .5], beep: ['square', [1000, 1000, 1000], .2], chime: ['triangle', [523, 659, 784], .3], classic: ['sawtooth', [800, 600, 800, 600, 800, 600], .18] };
    const s = sounds[this.data.sound];
    this.unlockAudio();
    if (!s || !audio || !this.data.volume) return;
    s[1].forEach((freq, i) => {
      const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + i * s[2];
      osc.type = s[0]; osc.frequency.value = freq;
      gain.gain.setValueAtTime(this.data.volume / 300, t);
      gain.gain.exponentialRampToValueAtTime(.0001, t + s[2] * 1.5);
      osc.connect(gain).connect(audio.destination); osc.start(t); osc.stop(t + s[2] * 1.5);
    });
  }
};
