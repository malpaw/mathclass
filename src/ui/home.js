import { levelFor } from '../core/rewards.js';
import { daysPlayed } from '../core/stats.js';
import { t } from '../i18n/pl.js';
import { h } from './dom.js';

export const starCount = (n, testId) =>
  h('p', { class: 'star-count' },
    h('span', { 'aria-hidden': 'true' }, '⭐'),
    h('span', { class: 'hidden' }, `${t.stars}: `),
    h('strong', { 'data-testid': testId }, String(n)));

function journey(stars) {
  const { level, into, needed } = levelFor(stars);
  return h('section', { class: 'journey' },
    h('div', { class: 'stop' }, h('i', { class: 'mini-planet here' }), t.place(level)),
    h('div', { class: 'track' },
      h('div', { class: 'path', vars: { '--done': into / needed } },
        h('span', { class: 'rocket', 'aria-hidden': 'true' }, '🚀')),
      h('p', {}, t.toNext(needed - into))),
    h('div', { class: 'stop' }, h('i', { class: 'mini-planet' }), t.place(level + 1)));
}

const planet = (app, kind, sample, topics) =>
  h('button', { class: `planet ${kind}`, type: 'button', onclick: () => app.go('round', { topics }) },
    h('span', { class: 'globe', 'aria-hidden': 'true' }, h('span', {}, sample)),
    h('span', { class: 'name' }, t[kind]));

export function home(app) {
  const { settings, stars, days } = app.state;
  const played = daysPlayed(days);
  const soundButton = h('button', {
    class: 'quiet', type: 'button',
    'aria-label': settings.sound ? t.soundOn : t.soundOff,
    onclick: () => { app.changeSettings({ sound: !settings.sound }); app.go('home'); },
  }, settings.sound ? '🔊' : '🔇');

  return h('main', { class: 'home' },
    h('header', { class: 'bar' },
      starCount(stars, 'stars'),
      played > 0 && h('p', { class: 'days' }, t.daysPlayed(played)),
      h('span', { class: 'gap' }),
      soundButton,
      h('button', { class: 'quiet', type: 'button', onclick: () => app.go('album') }, t.album),
      h('button', { class: 'quiet', type: 'button', onclick: () => app.go('pin') }, t.parent)),
    app.saveFailed && h('p', { class: 'warning', role: 'alert' }, t.saveFailed),
    h('h1', {}, t.title),
    h('nav', { class: 'planets' },
      settings.add && planet(app, 'add', '2 + 3', ['add']),
      settings.mul && planet(app, 'mul', '2 · 3', ['mul']),
      settings.add && settings.mul && planet(app, 'mix', '+ ·', ['add', 'mul'])),
    journey(stars));
}
