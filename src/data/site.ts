import countries from './countries.json';
import { fill, type Values } from './fill.ts';
import { directionOf, localeOf, pathOf } from './languages.ts';
import { slugOf } from './pages.ts';
import { isComplete, textIn } from './translations.ts';
import { url } from './url.ts';

export const TOTALS = { events: 3222, killings: 5098, sources: 3571 };
export const PLACES = countries.length;

export function perLanguage<Result>(make: (lang: string) => Result) {
  const made = new Map<string, Result>();
  return (lang = 'en') => {
    if (!made.has(lang)) made.set(lang, make(lang));
    return made.get(lang)!;
  };
}

const NAMES_IN_DATA: Record<string, 'zh' | 'ja' | 'ar'> = { 'zh-Hant': 'zh', ja: 'ja', ar: 'ar' };
const WITH_ARTICLE = new Set([
  'Bahamas',
  'Central African Republic',
  'Comoros',
  'Czech Republic',
  'Democratic Republic of the Congo',
  'Dominican Republic',
  'Federated States of Micronesia',
  'Gambia',
  'Maldives',
  'Marshall Islands',
  'Netherlands',
  'Philippines',
  'Republic of the Congo',
  'Solomon Islands',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
]);

export const keyOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const siteIn = perLanguage((lang) => {
  const locale = localeOf(lang);

  function t(key: string, values: Values = {}) {
    const own = textIn(lang, key);
    const text = own ?? textIn('en', key);
    if (!text) throw new Error(`There is no English text for "${key}"`);
    return fill(text, { places: PLACES, ...values }, own ? lang : 'en');
  }

  const ownName = (country: (typeof countries)[number]) =>
    (NAMES_IN_DATA[lang] && country[NAMES_IN_DATA[lang]]) ||
    (textIn(lang, `names.${slugOf(country.name)}`) as string | undefined);
  const names = Object.fromEntries(
    countries.map((country) => [country.code, ownName(country) ?? country.name]),
  );

  function date(text: string): string {
    if (lang === 'en') return text;
    const [from, to] = text.split(' to ');
    if (to) {
      const year = to.match(/\d{4}$/)?.[0] ?? '';
      const start = /\d{4}/.test(from) ? from : `${from} ${year}`;
      return t('words.range', { from: date(start), to: date(to) });
    }
    const [, day, month, year] = text.match(/^(?:(\d{1,2}) )?([A-Z][a-z]+) (\d{4})$/) ?? [];
    if (!month) return text;
    return new Date(`${day ?? 1} ${month} ${year} UTC`).toLocaleDateString(locale, {
      day: day ? 'numeric' : undefined,
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }

  return {
    lang,
    t,
    names,
    date,
    direction: directionOf(lang),
    complete: lang === 'en' || (isComplete(lang) && countries.every(ownName)),
    link: (path: string) => url(`/${pathOf(lang)}${path}`),
    number: (value: number) => value.toLocaleString(locale),
    decimal: (value: number) =>
      value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    inText: (code: string) =>
      lang === 'en' && WITH_ARTICLE.has(names[code]) ? `the ${names[code]}` : names[code],
  };
});

export type Site = ReturnType<typeof siteIn>;
