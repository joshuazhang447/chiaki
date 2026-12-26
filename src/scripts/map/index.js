import { BANDS, bandOf, LEVELS } from '../../data/levels.ts';
import { pagesIn } from '../../data/pages.ts';
import { url } from '../../data/url.ts';
import { $, $$, toast } from '../dom.js';
import { countries, decimal, language, t } from '../words.js';
import { loadLand, loadModel, loadWorld } from './data.js';
import { createFlatMap } from './flat.js';

const WORLD_WIDTH = 2 * Math.PI * 330;
const NO_LEAF = new Set(['PSE', 'UKR', 'SYR', 'LBN', 'SDN']);
const NOTES = { USA: 'front.map.state' };
const WAIT_FOR_3D = 6000;
const LEAF_TIME = 760;

const pages = pagesIn(language);
const levelName = (level) => t(`scores.levels.${LEVELS[level].id}.name`);
const box = $('#map');
const card = $('#place');
const key = $('#key');
const kindInputs = $$('#kind input');
const scoreInputs = $$('#score input');
const places = Object.fromEntries(countries.map((country) => [country.code, country]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const start = { x: innerWidth > innerHeight ? -60 : -120, y: 170, d: 9999 };
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

let kind = '';
let score = history.state?.map?.score ?? 'overall';
let map = null;
let world = null;
let flat = null;
let chosen = null;
let only = null;

const bandIn = (name) => (code) =>
  name === 'overall' ? places[code].level : bandOf(places[code][name]);
const shownScore = () => (kind === 'flat' ? score : 'overall');

let saveTimer;

function save() {
  const { x, y, d } = map.now;
  history.replaceState({ ...history.state, map: { x, y, d, kind, score, chosen } }, '');
}

function onmove(closest, farthest) {
  $('#in').disabled = closest;
  $('#out').disabled = farthest;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 250);
}

function taken() {
  const origin = box.getBoundingClientRect();
  return [$('#kind'), $('#score'), $('.zoom'), card]
    .filter((element) => element.offsetWidth)
    .map((element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect();
      return [
        left - origin.left - 4,
        top - origin.top - 4,
        right - origin.left + 4,
        bottom - origin.top + 4,
      ];
    });
}

function canDraw3d() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

function drawKey() {
  const name = shownScore();
  const band = bandIn(name);
  $$('button', key).forEach((button, level) => {
    $('b', button).textContent = countries.filter(({ code }) => band(code) === level).length;
    $('span', button).textContent = BANDS[name]
      ? t(`scores.scores.${name}.bands.${BANDS[name][level]}.title`)
      : levelName(level);
    button.setAttribute('aria-pressed', String(level === only));
  });
  $$('[data-means]').forEach((text) => (text.hidden = text.dataset.means !== name));
}

function paint(nextOnly = null) {
  only = nextOnly;
  flat?.colour(bandIn(score), only);
  drawKey();
}

function onslow(lost) {
  if (kind !== '3d') return;
  if (lost) world = null;
  show('flat', true).then(() => toast(t(lost ? 'front.map.stopped' : 'front.map.slow')));
}

async function openWorld(view) {
  const [data, { createWorld }] = await Promise.all([loadWorld(), import('./world.js')]);
  const names = $('#names3');
  world = createWorld({
    box,
    names,
    data,
    places,
    still,
    model: loadModel,
    view,
    onmove,
    onslow,
    taken,
  });
}

async function openFlat(view) {
  const land = await loadLand();
  const names = $('#names2');
  flat = createFlatMap({
    box,
    names,
    land,
    places,
    view,
    bandOf: bandIn(score),
    onmove,
    still,
    taken,
  });
}

async function show(next, quiet) {
  if (next === kind) return;
  const view = map
    ? { x: map.now.x, y: map.now.y, d: map.now.d }
    : { ...start, ...history.state?.map };
  box.classList.add('loading');
  try {
    if (next === '3d' && !world) await openWorld(view);
    if (next === 'flat' && !flat) await openFlat(view);
  } catch (error) {
    if (next === 'flat') throw error;
    console.error(error);
    if (!quiet) toast(t('front.map.no3d'));
    return show('flat', true);
  } finally {
    box.classList.remove('loading');
  }
  if (next === '3d' && quiet && kind) return world.stop();

  const target = next === '3d' ? world : flat;
  if (map && map !== target) map.stop();
  kind = next;
  map = target;
  box.dataset.map = next;
  map.start();
  map.fit();
  Object.assign(map.to, { x: view.x, y: view.y, d: view.d });
  map.pan(0, 0);
  map.snap();
  map.mark(chosen);
  kindInputs.forEach((input) => (input.checked = input.value === next));
  paint(next === '3d' ? null : only);
}

function hitsRing(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

function countryAt(px, py) {
  const point = map.ground(px, py);
  if (!point) return null;
  const unit = map.unit();
  const reach = 22 * unit;
  let best = null;
  let nearest = reach;
  for (const area of map.areas) {
    const [left, bottom, right, top] = area.b;
    const middle = (left + right) / 2;
    const away = (((point.x - middle) % WORLD_WIDTH) + WORLD_WIDTH * 1.5) % WORLD_WIDTH;
    const x = middle + away - WORLD_WIDTH / 2;
    if (x < left - reach || x > right + reach) continue;
    if (point.y < bottom - reach || point.y > top + reach) continue;
    const small = Math.max(right - left, top - bottom) < 16 * unit;
    const inside = area.rings.reduce((odd, ring) => odd !== hitsRing(ring, x, point.y), false);
    let distance = Infinity;
    if (small) distance = Math.hypot(x - area.c[0], point.y - area.c[1]) * 0.4;
    else if (inside) distance = 8 * unit;
    if (distance < nearest) {
      nearest = distance;
      best = area;
    }
  }
  return best && places[best.of] ? best.of : null;
}

function fillCard(code) {
  const { name, english, zh, level, overall, law, life } = places[code];
  const flag = $('.flag', card);
  flag.hidden = false;
  flag.src = url(`/flags/${code}.svg`);
  $('[data-name]', card).textContent = name;
  const second = $('[data-zh]', card);
  second.textContent = language === 'en' ? zh : english;
  second.lang = language === 'en' ? 'zh-Hant' : 'en';
  $('.mark', card).dataset.l = level;
  $('[data-level]', card).textContent = levelName(level);
  $('[data-note]', card).textContent = NOTES[code] ? t(NOTES[code]) : '';
  $('[data-overall]', card).textContent = decimal(overall);
  for (const [part, value] of Object.entries({ law, life })) {
    const element = $(`[data-part="${part}"]`, card);
    element.dataset.l = bandOf(value);
    $('dd', element).textContent = value;
  }
  const page = pages[code];
  const link = $('#open');
  link.hidden = !page;
  if (page) link.href = page;
  $('.soon', card).hidden = Boolean(page);
}

function moveTo(code) {
  const area = map.areas.find((one) => one.code === code);
  const [left, bottom, right, top] = area.view ?? area.b;
  const width = box.clientWidth;
  const height = box.clientHeight;
  const narrow = width < 760;
  const side = narrow ? 0 : card.offsetWidth + 24;
  const foot = narrow ? card.offsetHeight + 12 : 0;
  const lens = 2 * Math.tan((17 * Math.PI) / 180);
  const distance = Math.max(
    ((top - bottom) * 1.3) / (lens * (1 - foot / height)),
    ((right - left) * 1.3) / ((lens * (width - side)) / height),
    area.o?.s < 0.45 ? 1 : 14,
  );
  const unit = (lens * distance) / height;
  const x = (left + right) / 2 - (side / 2) * unit;
  const y = (bottom + top) / 2 - (foot / 2) * unit;
  map.go(x, y, distance);
}

function choose(code, move = true) {
  if (code && only !== null && bandIn(shownScore())(code) !== only) paint();
  chosen = code;
  map.mark(code);
  card.hidden = !code;
  if (code) {
    fillCard(code);
    if (move) moveTo(code);
  }
  save();
}

function openPage(code) {
  const page = pages[code];
  if (!page) return;
  save();
  sessionStorage.setItem('chiaki', '1');
  if (still) {
    location.href = page;
    return;
  }
  const area = map.areas.find((one) => one.code === code);
  const [left, bottom, right, top] = area.view ?? area.b;
  map.go((left + right) / 2, (bottom + top) / 2, map.to.d * 0.5);
  if (!NO_LEAF.has(code)) {
    const leaf = new Image();
    leaf.src = url('/logo/mark-color.svg');
    leaf.alt = '';
    leaf.className = 'leaf';
    box.append(leaf);
  }
  box.classList.add('dive');
  setTimeout(() => (location.href = page), LEAF_TIME);
}

function listenToPointers() {
  const pointers = new Map();
  let grabbed = null;
  let spread = 0;
  let press = null;
  let lastTap = 0;

  const position = (event) => {
    const { left, top } = box.getBoundingClientRect();
    return [event.clientX - left, event.clientY - top];
  };

  box.addEventListener('pointerdown', (event) => {
    if (!map || event.target.closest('button, a, label')) return;
    try {
      box.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
    const [x, y] = position(event);
    pointers.set(event.pointerId, [x, y]);
    Object.assign(map.to, map.now);
    grabbed = map.ground(x, y);
    spread = 0;
    press = pointers.size === 1 ? { x, y, time: performance.now() } : null;
  });

  box.addEventListener('pointermove', (event) => {
    if (!pointers.has(event.pointerId)) return;
    const [x, y] = position(event);
    pointers.set(event.pointerId, [x, y]);
    if (press && Math.hypot(x - press.x, y - press.y) > 7) press = null;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (spread) {
        map.zoom(spread / distance, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        map.snap();
      }
      spread = distance;
      grabbed = null;
      return;
    }
    if (press) return;
    const point = map.ground(x, y);
    if (!grabbed) grabbed = point;
    else if (point) {
      map.pan(clamp(grabbed.x - point.x, -400, 400), clamp(grabbed.y - point.y, -400, 400));
      map.snap();
    }
  });

  const release = (event) => {
    const known = pointers.delete(event.pointerId);
    grabbed = null;
    spread = 0;
    const tap = press;
    if (!known || !tap || event.type === 'pointercancel') return;
    press = null;
    const time = performance.now();
    if (time - tap.time > 600) return;
    const code = countryAt(tap.x, tap.y);
    if (code && code === chosen && time - lastTap < 420) return openPage(code);
    lastTap = time;
    if (code || chosen) choose(code);
  };
  box.addEventListener('pointerup', release);
  box.addEventListener('pointercancel', release);

  box.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      map?.zoom(Math.exp(clamp(event.deltaY, -120, 120) * 0.0022), ...position(event));
    },
    { passive: false },
  );
}

function listenToKeys() {
  box.addEventListener('keydown', (event) => {
    if (event.target !== box || !map) return;
    const step = map.to.d * 0.12;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    if (moves[event.key]) {
      event.preventDefault();
      map.pan(...moves[event.key]);
      map.wake();
    } else if (event.key === '+' || event.key === '=') {
      map.zoom(0.7);
    } else if (event.key === '-') {
      map.zoom(1.43);
    } else if (event.key === 'Enter') {
      const code = countryAt(box.clientWidth / 2, box.clientHeight / 2);
      if (code) choose(code);
    } else if (event.key === 'Escape' && chosen) {
      choose(null);
    }
  });
}

kindInputs.forEach((input) => input.addEventListener('change', () => show(input.value)));
scoreInputs.forEach((input) => {
  input.checked = input.value === score;
  input.addEventListener('change', () => {
    score = input.value;
    paint();
    save();
  });
});

$('#in').addEventListener('click', () => map?.zoom(0.6));
$('#out').addEventListener('click', () => map?.zoom(1.66));

card.addEventListener('click', (event) => {
  if (event.target.closest('#gone')) {
    choose(null);
    box.focus();
  }
  if (!event.target.closest('#open') || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  openPage(chosen);
});

key.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const level = Number(button.dataset.l);
  const next = level === only ? null : level;
  if (kind !== 'flat') {
    score = 'overall';
    scoreInputs.forEach((input) => (input.checked = input.value === score));
  }
  await show('flat');
  paint(next);
  if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'end' });
});

document.addEventListener('country', (event) => {
  event.preventDefault();
  if (box.getBoundingClientRect().top < 0) scrollTo({ top: 0 });
  choose(event.detail);
  box.focus({ preventScroll: true });
});

addEventListener('resize', () => map?.fit());
addEventListener('pageshow', () => {
  box.classList.remove('dive');
  $('.leaf', box)?.remove();
});
document.fonts?.ready.then(() => map?.fit());
listenToPointers();
listenToKeys();

const before = history.state?.map;
const wanted = location.hash.slice(1);
const light = still || navigator.connection?.saveData || !canDraw3d();
const tooLate = setTimeout(() => {
  if (!kind) show('flat', true);
}, WAIT_FOR_3D);

try {
  await show(before?.kind || (light ? 'flat' : '3d'), true);
  if (before?.chosen) choose(before.chosen, false);
  else if (places[wanted]) choose(wanted);
} catch (error) {
  console.error(error);
  toast(t('front.map.failed'));
} finally {
  clearTimeout(tooLate);
  box.classList.remove('wait');
}

if (import.meta.env.DEV) {
  window.CHIAKI_MAP = {
    get at() {
      return map;
    },
    show,
    choose,
    countryAt,
  };
}
