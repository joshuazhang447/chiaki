import inData from '../data/countries.json';
import { fill } from '../data/fill.ts';
import { localeOf } from '../data/languages.ts';

const page = JSON.parse(document.getElementById('browser-words').textContent);

export const language = page.lang;
export const t = (key, values = {}) => fill(page.words[key] ?? key, values, language);
export const decimal = (value) =>
  value.toLocaleString(localeOf(language), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const countries = inData.map((country) => ({
  ...country,
  english: country.name,
  name: page.names?.[country.code] ?? country.name,
}));
