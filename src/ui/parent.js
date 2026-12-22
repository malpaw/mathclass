import { MASTERED } from '../core/boxes.js';
import { dayKey } from '../core/dates.js';
import { factFor, FACTS } from '../core/facts.js';
import { activity, daysPlayed, factStats, hardest } from '../core/stats.js';
import { t } from '../i18n/pl.js';
import { h } from './dom.js';

const nameOf = (f) => `${f.a} ${t.sign[f.topic]} ${f.b}`;

const details = (record) => {
  const s = factStats(record);
  return s ? t.details(s.box, t.percent(s.accuracy), t.seconds(s.typicalMs), s.seen) : t.notSeen;
};

function figures(state, now) {
  const week = activity(state.days, now, 7);
  const sum = (name) => week.reduce((total, d) => total + d[name], 0);
  const mastered = Object.values(state.facts).filter((r) => r.box === MASTERED).length;
  const tile = (value, label) => h('div', { class: 'tile' }, h('strong', {}, value), label);
  return h('div', { class: 'tiles' },
    tile(`${mastered} / ${FACTS.length}`, t.totalMastered),
    tile(sum('answered') ? t.percent(sum('correct') / sum('answered')) : '–', t.totalAccuracy),
    tile(String(daysPlayed(state.days)), t.totalDays),
    tile(String(state.stars), t.totalStars));
}

function hardestTable(facts) {
  const list = hardest(facts, 10);
  if (list.length === 0) return h('p', { 'data-testid': 'hardest' }, t.hardestNone);
  return h('table', { class: 'list', 'data-testid': 'hardest' },
    h('thead', {}, h('tr', {}, [t.colFact, t.colAccuracy, t.colTime, t.colBox].map((c) => h('th', {}, c)))),
    h('tbody', {}, list.map((x) => h('tr', {},
      h('td', {}, h('strong', {}, nameOf(x.fact))),
      h('td', {}, t.percent(x.accuracy)),
      h('td', {}, t.seconds(x.typicalMs)),
      h('td', {}, String(x.box))))));
}

function map(topic, max, facts) {
  const numbers = Array.from({ length: max }, (_, i) => i + 1);
  const cell = (a, b) => {
    const fact = factFor(topic, a, b);
    const record = facts[fact.id];
    const info = details(record);
    const name = `${a} ${t.sign[topic]} ${b}`;
    return h('td', {
      'data-fact': fact.id, 'data-box': record?.box ?? 0, 'data-tip': `${name} = ${fact.answer}\n${info}`,
      'aria-label': `${name}: ${info}`,
    }, String(fact.answer));
  };
  return h('table', { class: 'map' },
    h('caption', {}, t[topic]),
    h('thead', {}, h('tr', {}, h('th', {}, t.sign[topic]), numbers.map((n) => h('th', {}, String(n))))),
    h('tbody', {}, numbers.map((a) => h('tr', {}, h('th', {}, String(a)), numbers.map((b) => cell(a, b))))));
}

const legend = () => h('ul', { class: 'legend' },
  t.boxes.map((label, box) => h('li', {}, h('i', { 'data-box': box }), label)));

function chart(days, now) {
  const list = activity(days, now, 14);
  const most = Math.max(10, ...list.map((d) => d.answered));
  return h('ol', { class: 'chart', 'data-testid': 'activity' }, list.map((d) => {
    const info = t.activityDay(d.answered, d.answered ? t.percent(d.correct / d.answered) : '');
    return h('li', {
      'data-answered': d.answered, 'data-tip': `${t.day(d.date)}\n${info}`,
      'aria-label': `${t.day(d.date)}: ${info}`,
    },
    h('span', { class: 'column' },
      d.answered > 0 && h('span', { class: 'value' }, String(d.answered)),
      h('i', { vars: { '--height': d.answered / most } })),
    h('span', { class: 'date' }, t.day(d.date)));
  }));
}

function settingsForm(app) {
  const { settings } = app.state;
  const change = (values) => { app.changeSettings(values); app.go('parent'); };
  const check = (name, label, disabled = false) => h('label', { class: 'check' },
    h('input', { type: 'checkbox', checked: settings[name], disabled, onchange: (e) => change({ [name]: e.target.checked }) }),
    label);
  const choice = (id, label, name, options, show = String) => h('div', { class: 'field-row' },
    h('label', { for: id }, label),
    h('select', { id, onchange: (e) => change({ [name]: Number(e.target.value) }) },
      options.map((o) => h('option', { value: String(o), selected: o === settings[name] }, show(o)))));

  const limits = [...new Set([4000, 5000, 6000, 8000, 10_000, 12_000, 15_000, settings.fastMs])].sort((a, b) => a - b);
  return h('div', { class: 'settings' },
    h('fieldset', {}, h('legend', {}, t.topics),
      check('add', t.add, settings.add && !settings.mul),
      check('mul', t.mul, settings.mul && !settings.add)),
    choice('round-length', t.roundLength, 'roundLength', [5, 10, 15, 20]),
    choice('fast', t.fastLimit, 'fastMs', limits, (ms) => String(ms / 1000)),
    h('p', { class: 'note' }, t.fastHint),
    check('sound', t.sound));
}

function backup(app, message) {
  const status = h('p', { class: 'status', role: 'status' }, message ?? '');

  function exportFile() {
    const url = URL.createObjectURL(new Blob([app.exportText()], { type: 'application/json' }));
    h('a', { href: url, download: `mathclass-${dayKey(app.now())}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async function importFile(event) {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;
    try {
      const next = app.parseBackup(await file.text());
      if (confirm(t.confirmImport)) {
        app.replaceProgress(next);
        app.go('parent', { message: t.imported });
      }
    } catch {
      status.textContent = t.importBad;
    }
    input.value = '';
  }

  return h('div', { class: 'backup' },
    h('p', { class: 'note' }, t.backupHint),
    h('div', { class: 'actions' },
      h('button', { type: 'button', onclick: exportFile }, t.exportFile),
      h('label', { class: 'file' }, t.importFile,
        h('input', { type: 'file', accept: '.json,application/json', onchange: importFile })),
      h('button', {
        type: 'button', class: 'danger',
        onclick: () => { if (confirm(t.confirmReset)) { app.reset(); app.go('parent'); } },
      }, t.reset)),
    status);
}

/** One tooltip for everything with a data-tip. */
function tooltip(root) {
  const tip = h('div', { class: 'tooltip', role: 'tooltip', hidden: true });
  root.addEventListener('mouseover', (event) => {
    const target = event.target.closest('[data-tip]');
    tip.hidden = !target;
    if (!target) return;
    tip.textContent = target.dataset.tip;
    const box = target.getBoundingClientRect();
    const left = Math.min(Math.max(8, box.left + box.width / 2 - tip.offsetWidth / 2), innerWidth - tip.offsetWidth - 8);
    const above = box.top - tip.offsetHeight - 6;
    tip.style.left = `${left + scrollX}px`;
    tip.style.top = `${(above > 8 ? above : box.bottom + 6) + scrollY}px`;
  });
  root.addEventListener('mouseleave', () => { tip.hidden = true; });
  return tip;
}

export function parent(app, { message } = {}) {
  const { state } = app;
  const now = app.now();
  const section = (title, note, ...content) =>
    h('section', {}, h('h2', {}, title), note && h('p', { class: 'note' }, note), content);

  const root = h('main', { class: 'parent' },
    h('header', { class: 'bar' },
      h('h1', {}, t.parent),
      h('button', { type: 'button', onclick: () => app.go('home') }, t.back)),
    figures(state, now),
    h('div', { class: 'columns' },
      section(t.hardest, t.statsNote, hardestTable(state.facts)),
      section(t.activity, t.activityNote, chart(state.days, now))),
    section(t.map, t.mapNote, legend(),
      h('div', { class: 'maps' }, map('add', 9, state.facts), map('mul', 10, state.facts))),
    h('div', { class: 'columns' },
      section(t.settings, null, settingsForm(app)),
      section(t.backup, null, backup(app, message))));
  root.append(tooltip(root));
  return root;
}
