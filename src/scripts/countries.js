import { $, $$ } from './dom.js';
import { createPicker } from './picker.js';
import { matchRank } from './search.js';
import { countries, t } from './words.js';

const FIRST = 30;
const table = $('#list');
const body = $('tbody', table);
const heads = $$('thead th[data-sort]', table);
const views = $$('#views button');
const levels = $$('#levels button');
const seek = $('#seek');
const more = $('#more');
const byCode = Object.fromEntries(countries.map((country) => [country.code, country]));

const rows = $$('tr', body).map((row) => ({
  row,
  country: byCode[row.id],
  rank: Number(row.dataset.rank),
  cells: Object.fromEntries($$('td[data-s]', row).map((cell) => [cell.dataset.s, cell])),
}));

const state = { view: 'rank', level: '', sort: 'rank', up: true, all: false };

function valueOf({ rank, country, cells }, key) {
  if (key === 'rank') return rank;
  if (key in country) return country[key];
  const cell = cells[key];
  return cell.matches('.law') ? Number(cell.dataset.a ?? -1) : Number(cell.textContent);
}

function order() {
  const sign = state.up ? 1 : -1;
  const sorted = rows
    .map((entry) => ({ entry, value: valueOf(entry, state.sort) }))
    .sort((a, b) => sign * (a.value - b.value) || a.entry.rank - b.entry.rank);
  body.append(...sorted.map(({ entry }) => entry.row));
  heads.forEach((head) => {
    if (head.dataset.sort !== state.sort) return head.removeAttribute('aria-sort');
    head.setAttribute('aria-sort', state.up ? 'ascending' : 'descending');
  });
  return sorted.map(({ entry }) => entry);
}

let ordered = rows;

const region = createPicker($('#region'), show);
const column = createPicker($('#column'), (key) => {
  sortBy(key, false);
  pickColumn();
  show();
});

function show() {
  const typed = seek.value.trim();
  const matching = ordered.filter(
    ({ row, country }) =>
      (!state.level || row.dataset.level === state.level) &&
      (!region.value || row.dataset.region === region.value) &&
      (!typed || matchRank(country, typed) !== null),
  );
  const narrowed = Boolean(typed || region.value);
  const shown = new Set(state.all || narrowed ? matching : matching.slice(0, FIRST));
  rows.forEach((entry) => (entry.row.hidden = !shown.has(entry)));
  more.hidden = shown.size === matching.length;
  $('span', more).textContent = t('countries.list.more', { count: matching.length });
  $('#nil').hidden = matching.length > 0;
  table.hidden = !matching.length;
}

function pickColumn() {
  $$('.on', table).forEach((cell) => cell.classList.remove('on'));
  if (state.view === 'rank') return;
  rows.forEach(({ cells }) => cells[column.value].classList.add('on'));
}

function sortBy(key, up) {
  Object.assign(state, { sort: key, up });
  ordered = order();
}

function open(view) {
  state.view = view;
  table.dataset.view = view;
  views.forEach((button) => button.setAttribute('aria-pressed', String(button.value === view)));
  $$('[data-under]').forEach((text) => (text.hidden = text.dataset.under !== view));
  column.root.hidden = view === 'rank';
  if (view !== 'rank') column.showGroup(view);
  sortBy('rank', true);
  pickColumn();
  show();
}

views.forEach((button) => button.addEventListener('click', () => open(button.value)));
levels.forEach((button) =>
  button.addEventListener('click', () => {
    state.level = button.value;
    levels.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    show();
  }),
);
heads.forEach((head) =>
  $('button', head).addEventListener('click', () => {
    const key = head.dataset.sort;
    sortBy(key, key === state.sort ? !state.up : key === 'rank');
    show();
  }),
);
seek.addEventListener('input', show);
more.addEventListener('click', () => {
  const next = $$('tr:not([hidden])', body).length;
  state.all = true;
  show();
  $('a', $$('tr:not([hidden])', body)[next])?.focus({ preventScroll: true });
});
$$('a[data-region]').forEach((link) =>
  link.addEventListener('click', () => {
    region.select(link.dataset.region);
    seek.value = '';
    levels[0].click();
  }),
);
