(function (global) {
  'use strict';

  let active = null;
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

  function enhance(input, kind) {
    const wrapper = document.createElement('div');
    wrapper.className = 'picker-field';
    input.before(wrapper);
    wrapper.appendChild(input);
    input.classList.add('picker-native');
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'picker-trigger';
    trigger.id = input.id + '-trigger';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    const icon = document.createElement('span');
    icon.className = 'picker-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = kind === 'time'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>';
    const text = document.createElement('span');
    trigger.append(icon, text);
    wrapper.appendChild(trigger);
    const label = wrapper.parentElement.querySelector('label[for="' + input.id + '"]');
    if (label) label.htmlFor = trigger.id;
    let popup = null;
    let month = null;
    let hours = '';
    let minutes = '';

    function sync() {
      text.textContent = input.value || (kind === 'time' ? '--:--' : 'Select date');
      text.className = input.value ? '' : 'picker-placeholder';
      trigger.disabled = input.disabled;
      if (input.disabled) close(false);
    }

    function close(focus = true) {
      if (!popup) return;
      popup.remove();
      popup = null;
      trigger.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', keydown, true);
      window.removeEventListener('resize', position);
      document.removeEventListener('scroll', position, true);
      if (active === close) active = null;
      if (focus) trigger.focus();
    }

    function outside(event) {
      if (popup && !popup.contains(event.target) && !trigger.contains(event.target)) close(false);
    }

    function keydown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }

    function position() {
      if (!popup) return;
      const rect = trigger.getBoundingClientRect();
      const width = popup.offsetWidth;
      const height = popup.offsetHeight;
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const below = rect.bottom + 6;
      const top = below + height <= window.innerHeight - 8 ? below : Math.max(8, rect.top - height - 6);
      popup.style.left = left + 'px';
      popup.style.top = top + 'px';
    }

    function commit(value, finish) {
      input.value = value;
      sync();
      input.dispatchEvent(new Event('change', { bubbles: true }));
      if (finish) close();
    }

    function button(label, className, action) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = className;
      el.textContent = label;
      el.addEventListener('click', action);
      return el;
    }

    function renderDate() {
      popup.replaceChildren();
      const header = document.createElement('div');
      header.className = 'picker-date-header';
      const title = document.createElement('strong');
      title.textContent = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      function step(delta) {
        month = new Date(month.getFullYear(), month.getMonth() + delta, 1);
        renderDate();
        position();
      }
      const prev = button('‹', 'picker-nav', () => step(-1));
      const next = button('›', 'picker-nav', () => step(1));
      prev.setAttribute('aria-label', 'Previous month');
      next.setAttribute('aria-label', 'Next month');
      header.append(title, prev, next);
      const grid = document.createElement('div');
      grid.className = 'picker-date-grid';
      for (const day of ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']) {
        const label = document.createElement('span');
        label.className = 'picker-weekday';
        label.textContent = day;
        grid.appendChild(label);
      }
      const first = new Date(month.getFullYear(), month.getMonth(), 1);
      const today = iso(new Date());
      for (let i = 0; i < 42; i++) {
        const date = new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay() + i);
        const value = iso(date);
        const day = button(String(date.getDate()), 'picker-day', () => commit(value, true));
        day.classList.toggle('is-outside', date.getMonth() !== first.getMonth());
        day.classList.toggle('is-today', value === today);
        day.classList.toggle('is-selected', value === input.value);
        day.setAttribute('aria-label', value);
        day.setAttribute('aria-pressed', String(value === input.value));
        grid.appendChild(day);
      }
      const footer = document.createElement('div');
      footer.className = 'picker-footer';
      if (!input.required) footer.appendChild(button('Clear', 'picker-link', () => commit('', true)));
      footer.appendChild(button('Today', 'picker-link', () => commit(today, true)));
      popup.append(header, grid, footer);
    }

    function renderTime() {
      popup.replaceChildren();
      const columns = document.createElement('div');
      columns.className = 'picker-time-columns';
      function column(name, count, getValue, setValue) {
        const group = document.createElement('div');
        group.className = 'picker-time-group';
        const label = document.createElement('strong');
        label.textContent = name;
        const list = document.createElement('div');
        list.className = 'picker-time-list';
        list.setAttribute('aria-label', name);
        for (let i = 0; i < count; i++) {
          const value = pad(i);
          const option = button(value, 'picker-time-option', () => {
            setValue(value);
            for (const child of list.children) {
              const selected = child.textContent === value;
              child.classList.toggle('is-selected', selected);
              child.setAttribute('aria-pressed', String(selected));
            }
            hours = hours || '00';
            minutes = minutes || '00';
            commit(hours + ':' + minutes, false);
            for (const list of [hourList, minuteList]) {
              const current = list === hourList ? hours : minutes;
              for (const child of list.children) {
                const selected = child.textContent === current;
                child.classList.toggle('is-selected', selected);
                child.setAttribute('aria-pressed', String(selected));
              }
            }
          });
          const selected = getValue() === value;
          option.classList.toggle('is-selected', selected);
          option.setAttribute('aria-pressed', String(selected));
          list.appendChild(option);
        }
        group.append(label, list);
        columns.appendChild(group);
        return list;
      }
      const hourList = column('Hour', 24, () => hours, v => { hours = v; });
      const minuteList = column('Minute', 60, () => minutes, v => { minutes = v; });
      const footer = document.createElement('div');
      footer.className = 'picker-footer';
      footer.appendChild(button('Clear', 'picker-link', () => commit('', true)));
      footer.appendChild(button('Done', 'picker-link', () => close()));
      popup.append(columns, footer);
      return () => {
        for (const list of [hourList, minuteList]) {
          const selected = list.querySelector('.is-selected');
          if (selected) list.scrollTop = selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2;
        }
      };
    }

    trigger.addEventListener('click', () => {
      if (popup) { close(); return; }
      if (active) active(false);
      active = close;
      popup = document.createElement('div');
      popup.className = 'picker-popup';
      popup.setAttribute('role', 'dialog');
      popup.setAttribute('aria-label', kind === 'time' ? 'Select time' : 'Select date');
      document.body.appendChild(popup);
      trigger.setAttribute('aria-expanded', 'true');
      let afterPosition;
      if (kind === 'date') {
        const parts = input.value ? input.value.split('-').map(Number) : null;
        const now = new Date();
        month = parts ? new Date(parts[0], parts[1] - 1, 1) : new Date(now.getFullYear(), now.getMonth(), 1);
        renderDate();
      } else {
        [hours = '', minutes = ''] = input.value.split(':');
        afterPosition = renderTime();
      }
      position();
      if (afterPosition) afterPosition();
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('keydown', keydown, true);
      window.addEventListener('resize', position);
      document.addEventListener('scroll', position, true);
      (popup.querySelector('.is-selected') || popup.querySelector('button')).focus({ preventScroll: true });
    });
    input.addEventListener('invalid', event => {
      event.preventDefault();
      trigger.focus();
    });
    sync();
    return { sync, close };
  }

  global.StickyDesk = global.StickyDesk || {};
  global.StickyDesk.TimePicker = {
    enhanceTimeInput: input => enhance(input, 'time'),
    enhanceDateInput: input => enhance(input, 'date')
  };
})(window);
