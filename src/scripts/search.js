import otherNames from '../data/other-names.json';

export const ARABIC = /[\u0600-\u06ff]/;
const SHORTEST_PART = 3;

const plain = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640]/g, '')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064a')
    .toLowerCase()
    .replace(/[.,'\u2018\u2019]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[-\u2010-\u2013]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^the (?=\S)/, '')
    .replace(/^st\b/, 'saint');
const withoutArticle = (text) => plain(text).replace(/^\u0627\u0644/, '');

const others = new Map(
  Object.entries(otherNames).map(([code, { names, parts }]) => [
    code,
    { names: names.map(plain), parts: parts.map(plain) },
  ]),
);
const NO_OTHERS = { names: [], parts: [] };

export function matchRank(country, typed) {
  const wanted = plain(typed);
  if (!wanted) return null;
  if (ARABIC.test(typed)) {
    if (withoutArticle(country.ar).startsWith(withoutArticle(typed))) return 0;
    return plain(country.ar).includes(wanted) ? 1 : null;
  }
  const name = plain(country.name);
  const known = others.get(country.code) ?? NO_OTHERS;
  const names = [...known.names, plain(country.english)];
  const { parts } = known;
  const starts = (text) => text.startsWith(wanted);
  if (name === wanted) return 0;
  if (names.includes(wanted)) return 1;
  if (parts.includes(wanted)) return 2;
  if (starts(name) || country.code.toLowerCase() === wanted) return 3;
  const enough = wanted.length >= SHORTEST_PART;
  if (enough && names.some(starts)) return 4;
  if (enough && parts.some(starts)) return 5;
  if (name.includes(` ${wanted}`)) return 6;
  if (country.zh.includes(typed) || country.ja.includes(typed)) return 6;
  return enough && name.includes(wanted) ? 7 : null;
}
