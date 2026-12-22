import { createRound } from '../core/round.js';
import { levelFor } from '../core/rewards.js';
import { t } from '../i18n/pl.js';
import { animate, h } from './dom.js';
import { picture } from './picture.js';
import { play } from './sound.js';

const NEXT_AFTER_RIGHT = 900;
const NEXT_AFTER_FIXED = 1500;
const MAX_DIGITS = 3;

export function round(app, { topics }) {
  const game = createRound({ topics, length: app.state.settings.roundLength, random: app.random });
  const result = { topics, stars: 0, mastered: [], stickers: [], levelBefore: levelFor(app.state.stars).level };
  const sound = (name) => app.state.settings.sound && play(name);

  let current;
  let startedAt = 0;
  let typed = '';
  let phase = 'answer'; // answer -> (fix ->) pause -> answer
  let timer;

  const lamps = Array.from({ length: game.length }, () => h('i', { class: 'lamp' }));
  const progress = h('div', { class: 'lamps', role: 'img' }, lamps);
  const text = h('span', { 'data-testid': 'question' });
  const field = h('output', { class: 'field', 'aria-label': t.answer });
  const message = h('p', { class: 'message', role: 'status' });
  const explanation = h('div', { class: 'explanation' });
  const stage = h('section', { class: 'stage' },
    h('p', { class: 'question' }, text, h('span', {}, '='), field), message, explanation);

  function show(value) {
    typed = value;
    field.textContent = value;
  }

  function ask() {
    current = game.next(app.state.facts, app.now());
    const { fact, left, right } = current;
    text.textContent = `${left} ${t.sign[fact.topic]} ${right}`;
    text.setAttribute('data-number', String(game.done + 1));
    progress.setAttribute('aria-label', t.progress(game.done + 1, game.length));
    lamps[game.done].classList.add('now');
    stage.className = 'stage';
    message.textContent = '';
    explanation.replaceChildren();
    show('');
    phase = 'answer';
    startedAt = app.now();
  }

  function moveOn(delay) {
    phase = 'pause';
    timer = setTimeout(() => {
      if (!game.finished) return ask();
      app.finishRound();
      sound('finish');
      return app.go('summary', result);
    }, delay);
  }

  function celebrate(fixed) {
    const count = fixed ? 16 : 8;
    const stars = Array.from({ length: count }, (_, i) => h('i', {
      class: 'spark', 'aria-hidden': 'true',
      vars: { '--turn': `${(360 / count) * i}deg` },
    }, '⭐'));
    field.append(...stars);
  }

  function explain() {
    const { fact, left, right } = current;
    explanation.replaceChildren(h('figure', { 'data-testid': 'solution' },
      picture(fact.topic, left, right)));
  }

  function answerFirst(correct) {
    const outcome = app.answer({ factId: current.fact.id, correct, ms: app.now() - startedAt });
    const lamp = lamps[game.done];
    lamp.classList.remove('now');
    lamp.classList.add(correct ? 'right' : 'missed');
    game.answered(correct);

    result.stars += outcome.stars;
    result.stickers.push(...outcome.stickers);
    if (outcome.mastered) result.mastered.push(current.fact);

    if (correct) {
      const fixed = outcome.stars > 1;
      stage.classList.add('is-right');
      message.textContent = fixed ? t.fixed : t.praise[Math.floor(app.random() * t.praise.length)];
      celebrate(fixed);
      sound(fixed ? 'fixed' : 'right');
      moveOn(fixed ? NEXT_AFTER_FIXED : NEXT_AFTER_RIGHT);
    } else {
      stage.classList.add('is-wrong');
      message.textContent = t.almost;
      sound('wrong');
      explain();
      show('');
      phase = 'fix';
    }
  }

  function answerAgain(correct) {
    if (correct) {
      stage.classList.replace('is-wrong', 'is-right');
      message.textContent = t.corrected;
      sound('right');
      moveOn(NEXT_AFTER_RIGHT);
    } else {
      message.textContent = t.again;
      animate(field, 'shake');
      show('');
    }
  }

  function submit() {
    if (phase === 'pause' || typed === '') return;
    const correct = Number(typed) === current.fact.answer;
    if (phase === 'answer') answerFirst(correct);
    else answerAgain(correct);
  }

  const digit = (d) => {
    if (phase !== 'pause' && typed.length < MAX_DIGITS) show(typed === '0' ? d : typed + d);
  };
  const erase = () => { if (phase !== 'pause') show(typed.slice(0, -1)); };

  function onKey(event) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (/^\d$/.test(event.key)) digit(event.key);
    else if (event.key === 'Backspace') erase();
    else if (event.key === 'Enter' && !event.repeat && !event.target.closest('button')) submit();
    else return;
    event.preventDefault();
  }
  document.addEventListener('keydown', onKey);

  // The pad never takes keyboard focus, so clicking and typing can be mixed freely.
  const key = (label, action, props = {}) => h('button', {
    type: 'button', tabIndex: -1, onmousedown: (e) => e.preventDefault(), onclick: action, ...props,
  }, label);

  const pad = h('div', { class: 'pad' },
    ['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((d) => key(d, () => digit(d))),
    key('⌫', erase, { class: 'erase', 'aria-label': t.erase }),
    key('0', () => digit('0')),
    key('OK', submit, { class: 'ok' }));

  ask();

  return {
    element: h('main', { class: 'round' },
      h('header', { class: 'bar' },
        h('button', { class: 'quiet', type: 'button', onclick: () => app.go('home') }, t.quit),
        progress),
      h('div', { class: 'cockpit' }, stage, pad)),
    leave() {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
    },
  };
}
