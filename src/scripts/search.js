export const ARABIC = /[\u0600-\u06ff]/;
const plain = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640]/g, '')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064a')
    .toLowerCase();
const withoutArticle = (text) => plain(text).replace(/^\u0627\u0644/, '');

export function matchRank(country, typed) {
  const wanted = plain(typed);
  if (ARABIC.test(typed)) {
    if (withoutArticle(country.ar).startsWith(withoutArticle(typed))) return 0;
    return plain(country.ar).includes(wanted) ? 1 : null;
  }
  const name = plain(country.name);
  if (name.startsWith(wanted) || country.code.toLowerCase() === wanted) return 0;
  if (name.includes(` ${wanted}`)) return 1;
  if (country.zh.includes(typed) || country.ja.includes(typed)) return 1;
  return name.includes(wanted) ? 2 : null;
}
