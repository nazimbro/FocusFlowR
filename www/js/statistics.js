'use strict';
const Stats = {
  render() {
    const done = SessionLog.list.filter(h => h.type === 'Focus' && h.status === 'Completed');
    const days = {}, tasks = {}, weekdays = {};
    for (const h of done) {
      const m = +h.minutes || 0, weekday = new Date(h.at).toLocaleDateString('en', { weekday: 'long' });
      days[dayKey(h.at)] = (days[dayKey(h.at)] || 0) + m;
      tasks['$' + h.task] = (tasks['$' + h.task] || 0) + m;
      weekdays[weekday] = (weekdays[weekday] || 0) + m;
    }
    const on = n => days[dayKey(daysAgo(n))] || 0;
    const sum = (from, to) => { let s = 0; for (let n = from; n < to; n++) s += on(n); return s; };
    // A streak stays alive until a whole day passes without a session
    let streak = 0;
    for (let n = on(0) ? 0 : 1; on(n); n++) streak++;
    const best = Object.entries(weekdays).sort((a, b) => b[1] - a[1])[0];
    const sinceMonday = (new Date().getDay() + 6) % 7;
    const metrics = {
      "Today's sessions": done.filter(h => dayKey(h.at) === dayKey(Date.now())).length,
      "Today's focus": on(0) + ' min', 'This week': sum(0, sinceMonday + 1) + ' min',
      'Total sessions': done.length, 'Completed tasks': Tasks.list.filter(t => t.done).length,
      'Current streak': streak + ' days', 'Best day': best ? best[0] : 'No data yet'
    };
    $('#metrics').innerHTML = Object.entries(metrics).map(([k, v]) => `<div class="card">${k}<b>${v}</b></div>`).join('');
    const goal = Settings.data.goal, pct = Math.min(100, Math.round(on(0) / goal * 100));
    $('#goalBar').value = pct;
    $('#goalText').textContent = `${on(0)} of ${goal} minutes (${pct}%)`;
    const chart = (id, data) => {
      const max = Math.max(1, ...data.map(d => d[1]));
      $(id).innerHTML = data.map(([label, v]) => `<div>${v}<i style="height:${v / max * 70}%"></i>${label}</div>`).join('');
    };
    const short = (n, opts) => daysAgo(n).toLocaleDateString([], opts);
    chart('#daily', [6, 5, 4, 3, 2, 1, 0].map(n => [short(n, { weekday: 'short' }), on(n)]));
    chart('#weekly', [3, 2, 1, 0].map(w => {
      const monday = sinceMonday + w * 7;
      return [short(monday, { month: 'short', day: 'numeric' }), sum(Math.max(0, monday - 6), monday + 1)];
    }));
    const total = done.reduce((s, h) => s + (+h.minutes || 0), 0);
    $('#dist').innerHTML = Object.entries(tasks).sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([name, m]) => `<p>${esc(name.slice(1))}: ${m} min<progress max="${total}" value="${m}"></progress></p>`).join('') || 'Finish a focus session to see this chart.';
  }
};
