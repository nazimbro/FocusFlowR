'use strict';
/* Named SessionLog because window.History is a browser built-in */
const SessionLog = {
  list: store.get('history', []),
  init() {
    $('#search').oninput = $('#dateFilter').oninput = () => this.render();
    $('#clearBtn').onclick = () => {
      if (!confirm('Clear all history? This also resets statistics.')) return;
      this.list = []; this.save();
    };
    $('#exportBtn').onclick = () => {
      // Quote every cell and neutralise spreadsheet formulas
      const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
      const rows = [['Date', 'Time', 'Task', 'Type', 'Minutes', 'Status'], ...this.list.map(h => this.row(h))];
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
      link.download = 'focusflow-history.csv'; link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    this.render();
  },
  row(h) { return [dayKey(h.at), new Date(h.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), h.task, h.type, h.minutes, h.status]; },
  add(entry) { this.list.unshift(entry); this.save(); },
  save() { store.set('history', this.list); this.render(); Stats.render(); },
  render() {
    const q = $('#search').value.toLowerCase(), date = $('#dateFilter').value;
    const shown = this.list.filter(h => (!date || dayKey(h.at) === date) && `${h.task} ${h.type} ${h.status}`.toLowerCase().includes(q));
    $('#rows').innerHTML = shown.map(h => `<tr>${this.row(h).map((v, i) => `<td>${esc(v)}${i === 4 ? ' min' : ''}</td>`).join('')}</tr>`).join('') || '<tr><td colspan="6">No sessions found.</td></tr>';
  }
};
