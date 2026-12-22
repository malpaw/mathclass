// Pictures that help to work out an answer. They never show the result in digits,
// so the dots have to be counted.
import { h } from './dom.js';

const dots = (n, kind) => Array.from({ length: n }, () => h('i', { class: `dot ${kind}` }));

/** Two frames of ten: the second number first fills up the ten, then the rest follows. */
function tenFrames(left, right) {
  const cells = [...dots(left, 'a'), ...dots(right, 'b')];
  const frames = cells.length > 10 ? 2 : 1;
  while (cells.length < frames * 10) cells.push(h('i', { class: 'dot' }));
  return h('div', { class: 'frames' },
    Array.from({ length: frames }, (_, i) =>
      h('div', { class: 'frame' }, cells.slice(i * 10, i * 10 + 10))));
}

/** Rows and columns, with a small gap after five to make counting easier. */
function rows(left, right) {
  return h('div', { class: 'rows' }, Array.from({ length: left }, () =>
    h('div', { class: 'row' }, dots(right, 'a'))));
}

export const picture = (topic, left, right) =>
  h('div', { class: 'picture', 'aria-hidden': 'true' },
    topic === 'add' ? tenFrames(left, right) : rows(left, right));
