'use strict';
const Tasks = {
  list: store.get('tasks', []),
  activeId: store.get('active', ''),
  filter: 'all', editing: '',
  get active() { return this.list.find(t => t.id === this.activeId && !t.done); },
  init() {
    $('#taskForm').onsubmit = e => {
      e.preventDefault();
      const name = $('#taskName').value.trim();
      if (!name) return;
      const data = { name, priority: $('#priority').value, estimate: +$('#estimate').value };
      const old = this.list.find(t => t.id === this.editing);
      if (old) Object.assign(old, data);
      else this.list.push({ id: String(Date.now()), count: 0, done: false, ...data });
      this.editing = ''; e.target.reset(); $('#saveTask').textContent = 'Add task'; this.save();
    };
    $('#filters').onclick = e => { if (e.target.dataset.filter) { this.filter = e.target.dataset.filter; this.render(); } };
    $('#taskList').onclick = e => {
      const { act, id } = e.target.dataset, task = this.list.find(t => t.id === id);
      if (!task) return;
      if (act === 'select') this.activeId = id;
      if (act === 'done') task.done = !task.done;
      if (act === 'delete' && confirm('Delete this task?')) this.list = this.list.filter(t => t !== task);
      if (act === 'edit') {
        this.editing = id;
        $('#taskName').value = task.name; $('#priority').value = task.priority; $('#estimate').value = task.estimate;
        $('#saveTask').textContent = 'Save task'; $('#taskName').focus();
      }
      this.save();
    };
    this.render();
  },
  addSession(id) { const t = this.list.find(x => x.id === id); if (t) { t.count++; this.save(); } },
  save() { store.set('tasks', this.list); store.set('active', this.activeId); this.render(); Stats.render(); },
  render() {
    const shown = this.list.filter(t => this.filter === 'all' || t.done === (this.filter === 'done'));
    const button = (t, act, label) => `<button data-act="${act}" data-id="${esc(t.id)}">${label}</button>`;
    $('#taskList').innerHTML = shown.map(t => `<li class="card row ${t.done ? 'done' : ''}">
      <div><b>${esc(t.name)}</b><br>${esc(t.priority)} priority, ${+t.count} of ${+t.estimate} sessions<br>
      <progress max="${+t.estimate}" value="${+t.count}" aria-label="Task progress"></progress></div>
      <div class="row">${t.done ? '' : button(t, 'select', t.id === this.activeId ? 'Selected' : 'Select')}${button(t, 'done', t.done ? 'Reopen' : 'Complete')}${button(t, 'edit', 'Edit')}${button(t, 'delete', 'Delete')}</div></li>`).join('') || '<li class="card">No tasks here. Add one above.</li>';
    $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === this.filter));
    $('#current').textContent = this.active ? 'Working on: ' + this.active.name : 'No task selected';
  }
};
