import countries from './countries.json';
import { pathOf } from './languages.ts';
import { url } from './url.ts';

export const slugOf = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]+/g, '-');

export const pagesIn = (lang: string): Record<string, string> =>
  Object.fromEntries(
    countries.map(({ code, name }) => [code, url(`/${pathOf(lang)}/countries/${slugOf(name)}/`)]),
  );
