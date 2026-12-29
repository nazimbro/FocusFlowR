'use strict';
/* Android bridges for features a WebView lacks. Does nothing in a normal browser. */
if (window.Capacitor?.isNativePlatform()) {
  const { LocalNotifications: Notes, Filesystem, Share, StatusBar, App } = Capacitor.Plugins;

  // WebView has no Notification API, so settings.js talks to this stand-in
  window.Notification = class {
    static permission = 'default';
    static async requestPermission() {
      const { display } = await Notes.requestPermissions();
      return (this.permission = display === 'granted' ? 'granted' : 'denied');
    }
  };

  // Schedule the end-of-session alert with Android so it fires when the app is in the background
  let queue = Promise.resolve();
  const syncAlert = () => {
    const { end, mode } = Timer.state, wanted = end > Date.now() && Settings.data.notify ? end : 0;
    queue = queue.then(async () => {
      const old = store.get('alert', { at: 0, id: 0 });
      if (old.at === wanted) return;
      // Cancel only future alerts, so a delivered one stays visible
      if (old.at > Date.now()) await Notes.cancel({ notifications: [{ id: old.id }] });
      const id = Math.floor(wanted / 1000) % 2000000000;
      if (wanted) await Notes.schedule({ notifications: [{ id, title: 'FocusFlow', body: `${NAMES[mode]} finished.`, schedule: { at: new Date(wanted), allowWhileIdle: true } }] });
      store.set('alert', { at: wanted, id });
    }).catch(e => console.warn('Notification scheduling failed', e));
  };

  addEventListener('DOMContentLoaded', async () => {
    const save = Timer.save, settingsSave = Settings.save;
    Timer.save = function () { save.call(this); syncAlert(); };
    Settings.save = function (patch) { settingsSave.call(this, patch); syncAlert(); };
    if ((await Notes.checkPermissions()).display === 'granted') Notification.permission = 'granted';
    syncAlert();
  });

  // Blob downloads do not work in WebView: save the CSV and open the share sheet
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download) return click.call(this);
    const path = this.download;
    fetch(this.href).then(r => r.text())
      .then(data => Filesystem.writeFile({ path, data, directory: 'CACHE', encoding: 'utf8' }))
      .then(({ uri }) => Share.share({ title: path, files: [uri] }))
      .catch(e => { if (!/cancel/i.test(e.message)) alert('Export failed: ' + e.message); });
  };

  // Fullscreen hides the Android status bar
  let full = false;
  addEventListener('DOMContentLoaded', () => {
    $('#fullBtn').onclick = () => { full = !full; full ? StatusBar.hide() : StatusBar.show(); };
    const style = () => StatusBar.setStyle({ style: document.documentElement.dataset.theme === 'light' ? 'LIGHT' : 'DARK' });
    new MutationObserver(style).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    style();
  });

  App.addListener('backButton', () => {
    if (document.body.classList.contains('focus')) Timer.focusMode(false);
    else if (location.hash && location.hash !== '#timer') location.hash = 'timer';
    else App.minimizeApp();
  });
}
