import { GROUPS } from '../core/facts.js';
import { STICKERS } from '../core/rewards.js';
import { t } from '../i18n/pl.js';
import { h } from './dom.js';

function goal(sticker) {
  if (sticker.level) return t.stickerForLevel(sticker.level);
  const { topic, key } = GROUPS.find((g) => g.id === sticker.groupId);
  return t.stickerForGroup(topic, key);
}

export function album(app) {
  const { stickers } = app.state;
  const card = (s) => {
    const earned = Boolean(stickers[s.id]);
    return h('li', { class: earned ? 'sticker earned' : 'sticker' },
      h('span', { class: 'big', 'aria-hidden': 'true' }, earned ? s.picture : '?'),
      goal(s));
  };
  return h('main', { class: 'album' },
    h('header', { class: 'bar' },
      h('button', { class: 'quiet', type: 'button', onclick: () => app.go('home') }, t.home),
      h('h1', {}, t.album),
      h('p', {}, t.stickerCount(Object.keys(stickers).length, STICKERS.length))),
    h('ul', { class: 'stickers' }, STICKERS.map(card)));
}
