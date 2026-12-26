import { $, $$ } from './dom.js';
import { createPicker } from './picker.js';
import { t } from './words.js';

const FIRST = 8;
const STEP = 20;
const VIOLENCE = 'Violence';

const setLabel = (button, text) => ($('span', button).textContent = text);
const linked = () => document.getElementById(decodeURIComponent(location.hash.slice(1)));

function setUpEvidence() {
  const entries = $$('#log > li').map((element) => ({
    element,
    text: element.textContent.toLowerCase(),
  }));
  const kinds = $$('#sift button');
  const words = $('#words');
  const more = $('#more');
  const care = $('#care button');
  const hideLabel = care?.textContent.trim();
  const topic = createPicker($('#topic'), start);
  let kind = '';
  let calm = false;
  let limit = FIRST;

  const fits = ({ element, text }) => {
    const { k, t: about } = element.dataset;
    const typed = words.value.trim().toLowerCase();
    if (kind && k !== kind) return false;
    if (topic.value && about !== topic.value) return false;
    if (calm && about === VIOLENCE) return false;
    return !typed || text.includes(typed);
  };

  function show() {
    const matching = entries.filter(fits);
    const shown = matching.slice(0, limit);
    entries.forEach((entry) => (entry.element.hidden = !shown.includes(entry)));
    const some = matching.length < entries.length;
    $('#count').textContent = matching.length
      ? t(some ? 'country.evidence.showingSome' : 'country.evidence.showing', {
          shown: shown.length,
          count: matching.length,
          entries: entries.length,
        })
      : '';
    $('#none').hidden = matching.length > 0;
    more.hidden = shown.length === matching.length;
    const next = Math.min(STEP, matching.length - shown.length);
    setLabel(more, t('country.evidence.moreCount', { count: next }));
    kinds.forEach((button) => button.setAttribute('aria-pressed', String(button.value === kind)));
    if (care) setLabel(care, calm ? t('country.evidence.showAgain') : hideLabel);
  }

  function start() {
    limit = FIRST;
    show();
  }

  function clear() {
    kind = '';
    words.value = '';
    topic.select('');
    calm = false;
  }

  function openLinked() {
    const at = entries.findIndex(({ element }) => element === linked());
    if (at < 0) return;
    if (entries[at].element.hidden) {
      clear();
      limit = Math.max(FIRST, at + 1);
      show();
    }
    entries[at].element.scrollIntoView();
  }

  kinds.forEach((button) =>
    button.addEventListener('click', () => {
      kind = button.value;
      start();
    }),
  );
  words.addEventListener('input', start);
  more.addEventListener('click', () => {
    const before = limit;
    limit += STEP;
    show();
    const next = entries.filter(({ element }) => !element.hidden)[before];
    $('a', next?.element)?.focus({ preventScroll: true });
  });
  $('#reset').addEventListener('click', () => {
    clear();
    start();
  });
  care?.addEventListener('click', () => {
    calm = !calm;
    start();
  });
  show();
  openLinked();
  addEventListener('hashchange', openLinked);
}

function setUpSources() {
  const SHOWN = 12;
  const FEW = 16;
  const rows = $$('.sl > li').map((element) => ({
    element,
    text: `${element.textContent} ${$('.ttl', element).href}`.toLowerCase(),
  }));
  const seek = $('#find-source');
  const more = $('#more-sources');
  let all = rows.length <= FEW;

  function show() {
    const typed = seek.value.trim().toLowerCase();
    const matching = rows.filter(({ text }) => !typed || text.includes(typed));
    const shown = all || typed ? matching : matching.slice(0, SHOWN);
    rows.forEach((row) => (row.element.hidden = !shown.includes(row)));
    more.hidden = shown.length === matching.length;
    $('#source-count').textContent = typed
      ? t('country.sources.match', { shown: matching.length, count: rows.length })
      : t('country.sources.showing', { shown: shown.length, count: rows.length });
  }

  function openLinked() {
    const row = rows.find(({ element }) => element === linked());
    if (!row) return;
    if (row.element.hidden) {
      seek.value = '';
      all = true;
      show();
    }
    row.element.scrollIntoView();
  }

  seek.addEventListener('input', show);
  more.addEventListener('click', () => {
    all = true;
    show();
    $('a', rows[SHOWN].element).focus({ preventScroll: true });
  });
  show();
  openLinked();
  addEventListener('hashchange', openLinked);
}

function setUpStates() {
  const root = $('#mine');
  if (!root) return;
  const states = $$('[data-state]');
  createPicker(root, (name) => {
    states.forEach((state) => state.classList.toggle('mine-is', state.dataset.state === name));
    $('.mine-is')?.scrollIntoView({ block: 'center' });
  });
}

setUpEvidence();
setUpSources();
setUpStates();
$('#everyone')?.addEventListener('click', ({ currentTarget }) => {
  $$('.mourn li[hidden]').forEach((record) => (record.hidden = false));
  currentTarget.remove();
});
