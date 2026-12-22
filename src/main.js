// Connects the state, the storage and the screens.
import { finishRound, recordAnswer } from './core/progress.js';
import { emptyState } from './core/state.js';
import { createStore } from './storage/store.js';
import { album } from './ui/album.js';
import { home } from './ui/home.js';
import { parent } from './ui/parent.js';
import { pin } from './ui/pin.js';
import { round } from './ui/round.js';
import { summary } from './ui/summary.js';

const screens = { home, round, summary, album, pin, parent };
const place = document.getElementById('app');

// Reading `localStorage` itself can throw when the browser blocks it.
const store = createStore({
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
});

let leave;

const app = {
  state: store.load(),
  saveFailed: false,
  now: () => Date.now(),
  random: () => Math.random(),

  go(name, params) {
    leave?.();
    const screen = screens[name](app, params);
    const { element, enter } = screen instanceof Element ? { element: screen } : screen;
    leave = screen.leave;
    const samePlace = document.body.dataset.screen === name;
    document.body.dataset.screen = name;
    place.replaceChildren(element);
    if (!samePlace) scrollTo(0, 0);
    enter?.();
  },

  save(next) {
    app.state = next;
    app.saveFailed = !store.save(next);
  },
  answer(answer) {
    const { state, ...outcome } = recordAnswer(app.state, { ...answer, now: app.now() });
    app.save(state);
    return outcome;
  },
  finishRound: () => app.save(finishRound(app.state, app.now())),
  changeSettings: (values) => app.save({ ...app.state, settings: { ...app.state.settings, ...values } }),

  exportText: () => store.exportText(app.state),
  parseBackup: (text) => store.importText(text),
  replaceProgress: (next) =>
    app.save({ ...next, settings: { ...next.settings, pin: app.state.settings.pin } }),
  reset: () => app.save({ ...emptyState(), settings: app.state.settings }),
};

app.go('home');
