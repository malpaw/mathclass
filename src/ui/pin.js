import { t } from '../i18n/pl.js';
import { h } from './dom.js';

export function pin(app) {
  const saved = app.state.settings.pin;
  const input = h('input', {
    id: 'pin', class: 'pin', type: 'text', inputMode: 'numeric', maxLength: 4, autocomplete: 'off',
  });
  const error = h('p', { class: 'error', role: 'alert' });

  function submit(event) {
    event.preventDefault();
    const value = input.value;
    if (!/^\d{4}$/.test(value)) error.textContent = t.pinFormat;
    else if (saved !== null && value !== saved) error.textContent = t.pinWrong;
    else {
      if (saved === null) app.changeSettings({ pin: value });
      app.go('parent');
      return;
    }
    input.value = '';
    input.focus();
  }

  return {
    element: h('main', { class: 'pin-screen' },
      h('form', { onsubmit: submit },
        h('h1', {}, saved === null ? t.pinNew : t.pinEnter),
        saved === null && h('p', {}, t.pinNewHint),
        h('label', { for: 'pin', class: 'hidden' }, 'PIN'),
        input, error,
        h('div', { class: 'actions' },
          h('button', { class: 'primary', type: 'submit' }, t.next),
          h('button', { class: 'quiet', type: 'button', onclick: () => app.go('home') }, t.back)))),
    enter: () => input.focus(),
  };
}
