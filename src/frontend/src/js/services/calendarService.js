/**
 * StickyDesk Calendar Service
 *
 * Unifies:
 * 1. Tasks sourced directly from active Notes that have a deadline
 *    (automatically excluding soft-deleted notes).
 * 2. Standalone Calendar Events.
 *
 * Ensures completion status of Calendar tasks is shared directly with NoteService.
 */
(function (global) {
  'use strict';

  function toIsoDateString(dateObj) {
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function parseIsoDate(isoDateStr) {
    if (!isoDateStr) return null;
    const [y, m, d] = isoDateStr.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  let indexedRevision = -1;
  let itemsByDate = new Map();

  function compareCalendarItems(a, b) {
    if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
    if (a.time && b.time && a.time !== b.time) return a.time.localeCompare(b.time);
    if (a.kind !== b.kind) return a.kind === 'event' ? -1 : 1;
    return a.title.localeCompare(b.title);
  }

  const CalendarService = {
    toIsoDateString,
    parseIsoDate,

    getAllEvents() {
      return global.StickyDesk.StorageRepository.getEvents();
    },

    getEventById(eventId) {
      return this.getAllEvents().find((ev) => ev.id === eventId) || null;
    },

    createEvent(payload) {
      const allDay = Boolean(payload.allDay);
      return global.StickyDesk.StorageRepository.createEvent({
        title: String(payload.title || '').trim() || 'Untitled Event',
        date: payload.date || toIsoDateString(new Date()),
        startTime: allDay ? '' : (payload.startTime || '09:00'),
        endTime: allDay ? '' : (payload.endTime || '10:00'),
        allDay,
        location: String(payload.location || '').trim(),
        notes: String(payload.notes || '').trim(),
        color: payload.color || '#4D6A88'
      });
    },

    updateEvent(eventId, updates) {
      const current = this.getEventById(eventId);
      if (!current) return Promise.reject(new Error('Event tidak ditemukan.'));

      const allDay = updates.allDay !== undefined ? Boolean(updates.allDay) : Boolean(current.allDay);
      return global.StickyDesk.StorageRepository.updateEvent({
        ...current,
        ...updates,
        title: updates.title !== undefined ? (String(updates.title).trim() || 'Untitled Event') : current.title,
        allDay,
        startTime: allDay ? '' : (updates.startTime ?? current.startTime),
        endTime: allDay ? '' : (updates.endTime ?? current.endTime)
      });
    },

    deleteEvent(eventId) {
      return global.StickyDesk.StorageRepository.deleteEvent(eventId);
    },

    // Build the date index once per storage revision, including after a reload.
    getItemsForDate(isoDate) {
      const repository = global.StickyDesk.StorageRepository;
      const revision = repository.getRevision();
      if (revision !== indexedRevision) {
        const next = new Map();
        function add(item) {
          if (!next.has(item.date)) next.set(item.date, []);
          next.get(item.date).push(item);
        }
        for (const note of global.StickyDesk.NoteService.getActiveNotes()) {
          if (!note.deadline) continue;
          add({
            kind: 'task', id: note.id,
            title: note.title || (note.type === 'todo' ? 'Checklist Note' : (note.content || '').slice(0, 42) || 'Untitled Note'),
            date: note.deadline, time: note.deadlineTime || '',
            allDay: !note.deadlineTime, completed: Boolean(note.completed),
            color: note.color, note
          });
        }
        for (const ev of repository.getEvents()) {
          add({
            kind: 'event', id: ev.id, title: ev.title, date: ev.date,
            time: ev.allDay ? '' : (ev.startTime || ''),
            endTime: ev.allDay ? '' : (ev.endTime || ''),
            allDay: Boolean(ev.allDay || !ev.startTime),
            color: ev.color || '#4D6A88', event: ev
          });
        }
        for (const items of next.values()) items.sort(compareCalendarItems);
        itemsByDate = next;
        indexedRevision = revision;
      }
      return (itemsByDate.get(isoDate) || []).slice();
    }
  };

  global.StickyDesk = global.StickyDesk || {};
  global.StickyDesk.CalendarService = CalendarService;
})(window);
