import { levelFor } from '../core/rewards.js';
import { t } from '../i18n/pl.js';
import { h } from './dom.js';
import { starCount } from './home.js';

export function summary(app, { topics, stars, stickers, mastered, levelBefore }) {
  const { level } = levelFor(app.state.stars);
  const again = h('button', { class: 'primary', type: 'button', onclick: () => app.go('round', { topics }) }, t.playAgain);
  return {
    element: h('main', { class: 'summary' },
      h('span', { class: 'liftoff', 'aria-hidden': 'true' }, '🚀'),
      h('h1', {}, t.roundOver),
      starCount(stars, 'round-stars'),
      level > levelBefore && h('p', { class: 'level-up' }, t.newLevel(level)),
      stickers.length > 0 && h('div', { class: 'new-stickers' }, stickers.map((s) =>
        h('p', { 'data-testid': 'new-sticker' },
          h('span', { class: 'big', 'aria-hidden': 'true' }, s.picture), t.newSticker))),
      mastered.length > 0 && h('p', { class: 'learned' }, `${t.mastered}: `,
        h('strong', {}, mastered.map((f) => `${f.a} ${t.sign[f.topic]} ${f.b}`).join(', '))),
      h('div', { class: 'actions' }, again,
        h('button', { class: 'quiet', type: 'button', onclick: () => app.go('album') }, t.album),
        h('button', { class: 'quiet', type: 'button', onclick: () => app.go('home') }, t.home))),
    enter: () => again.focus(),
  };
}
