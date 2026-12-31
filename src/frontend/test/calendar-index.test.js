const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('calendar indexes dates once per revision and refreshes after changes', () => {
  let revision = 0;
  let noteReads = 0;
  let eventReads = 0;
  const notes = [
    { id: 'n1', title: 'Task', deadline: '2026-12-31', deadlineTime: '09:00' },
    { id: 'n2', title: 'Deleted', deadline: '2026-12-31', deletedAt: '2026-12-01' },
    { id: 'n3', title: 'No date' }
  ];
  const events = [{ id: 'e1', title: 'Event', date: '2026-12-31', allDay: true }];
  const window = { StickyDesk: { StorageRepository: {
    getRevision: () => revision,
    getNotes: () => { noteReads++; return notes.slice(); },
    getEvents: () => { eventReads++; return events.slice(); }
  } } };
  const context = vm.createContext({ window });
  for (const file of ['noteService.js', 'calendarService.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/js/services', file), 'utf8'), context);
  }
  const calendar = window.StickyDesk.CalendarService;
  const items = calendar.getItemsForDate('2026-12-31');
  assert.equal(items.length, 2);
  assert.equal(items[0].id, 'e1');
  assert.equal(items[1].id, 'n1');
  items.pop();
  for (let day = 1; day <= 31; day++) calendar.getItemsForDate('2026-12-' + String(day).padStart(2, '0'));
  assert.equal(noteReads, 1);
  assert.equal(eventReads, 1);
  assert.equal(calendar.getItemsForDate('2026-12-31').length, 2);
  notes[0].deadline = '2027-01-01';
  revision++;
  assert.equal(calendar.getItemsForDate('2026-12-31').length, 1);
  assert.equal(calendar.getItemsForDate('2027-01-01')[0].id, 'n1');
  assert.equal(noteReads, 2);
  assert.equal(eventReads, 2);
});
