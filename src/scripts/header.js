import { pathOf } from '../data/languages.ts';
import { LEVELS } from '../data/levels.ts';
import { pagesIn } from '../data/pages.ts';
import { url } from '../data/url.ts';
import { $, $$, escapeHtml } from './dom.js';
import { createPicker } from './picker.js';
import { ARABIC, matchRank } from './search.js';
import { countries, language, t } from './words.js';

const SUGGESTED = new Set(['CHN', 'FRA', 'RUS', 'GBR', 'USA']);
const MOST_RESULTS = 5;

const home = (code) => url(`/${pathOf(code)}/`);
const pages = pagesIn(language);
const site = $('.topbar .site');
const menu = $('.site .menu');
const search = $('#search');
const input = $('#q');
const results = $('#res');
const openers = $$('[data-find]');

for (const link of $$('.leave')) {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    location.replace(link.href);
  });
}

function closeMenu() {
  site.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}

function toggleSearch(open) {
  search.hidden = !open;
  openers.forEach((button) => button.setAttribute('aria-expanded', String(open)));
  if (!open) return;
  closeMenu();
  input.value = '';
  runSearch();
  input.focus();
}

menu.addEventListener('click', () => {
  toggleSearch(false);
  menu.setAttribute('aria-expanded', String(site.classList.toggle('open')));
});
createPicker($('#tongue'), (code) => {
  if (code !== language) location.href = location.href.replace(home(language), home(code));
});
$('#tongue button').addEventListener('click', closeMenu);
$$('.topbar nav a').forEach((link) => link.addEventListener('click', closeMenu));
openers.forEach((button) => button.addEventListener('click', () => toggleSearch(search.hidden)));

const focusOpener = () => openers.find((button) => button.offsetWidth)?.focus();

$('#shut').addEventListener('click', () => {
  toggleSearch(false);
  focusOpener();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!search.hidden) {
    toggleSearch(false);
    focusOpener();
  } else if (site.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!search.hidden && !event.target.closest('#search, [data-find]')) toggleSearch(false);
});

let hits = [];
let selected = -1;

const levelMark = (level) => {
  const bars = LEVELS.map((_, i) => `<i${i === level ? ' class="on"' : ''}></i>`).join('');
  return `<span class="lv" data-l="${level}"><span aria-hidden="true">${bars}</span>${t(`scores.levels.${LEVELS[level].id}.name`)}</span>`;
};

function drawResults() {
  const inArabic = ARABIC.test(input.value);
  results.innerHTML =
    hits
      .map((country, i) => {
        const flag = `<img class="flag" src="${url(`/flags/${country.code}.svg`)}" alt="">`;
        let other = `<span lang="zh-Hant">${country.zh}</span>`;
        if (language !== 'en') other = `<span lang="en">${escapeHtml(country.english)}</span>`;
        else if (inArabic) other = `<span lang="ar" dir="rtl">${country.ar}</span>`;
        return `<li data-l="${country.level}"><button type="button" value="${country.code}"${i === selected ? ' class="hit"' : ''}><span>${flag}</span><b>${escapeHtml(country.name)}${other}</b><span>${levelMark(country.level)}</span></button></li>`;
      })
      .join('') || `<li class="nil">${escapeHtml(t('menu.search.none'))}</li>`;
}

function runSearch() {
  const typed = input.value.trim();
  hits = typed
    ? countries
        .map((country) => [country, matchRank(country, typed)])
        .filter(([, rank]) => rank !== null)
        .sort((a, b) => a[1] - b[1])
        .map(([country]) => country)
    : countries.filter((country) => SUGGESTED.has(country.code));
  hits = hits.slice(0, MOST_RESULTS);
  selected = typed ? 0 : -1;
  drawResults();
}

input.addEventListener('input', runSearch);
input.addEventListener('keydown', (event) => {
  if (/^Arrow(Up|Down)$/.test(event.key) && hits.length) {
    event.preventDefault();
    if (event.key === 'ArrowDown') selected = (selected + 1) % hits.length;
    else selected = (selected > 0 ? selected : hits.length) - 1;
    drawResults();
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    $('.hit', results)?.click();
  }
});
results.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  toggleSearch(false);
  const pick = new CustomEvent('country', { detail: button.value, cancelable: true });
  if (document.dispatchEvent(pick))
    location.href = pages[button.value] ?? `${home(language)}#${button.value}`;
});
runSearch();
