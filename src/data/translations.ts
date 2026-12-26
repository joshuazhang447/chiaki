import { parse } from 'yaml';
import { isPlural, type Text } from './fill.ts';
import { pathOf, SITE_LANGUAGES } from './languages.ts';

export type Tree = { [key: string]: Text | Tree };

const raw = import.meta.glob<string>('/translations/**/*.yml', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const trees: Record<string, Tree> = {};
const countryFiles: Record<string, Record<string, Tree>> = {};

for (const [path, text] of Object.entries(raw)) {
  const [lang, ...rest] = path.replace('/translations/', '').replace('.yml', '').split('/');
  const tree = (parse(text) ?? {}) as Tree;
  if (rest.length > 1) (countryFiles[lang] ??= {})[rest[1]] = tree;
  else (trees[lang] ??= {})[rest[0]] = tree;
}

const at = (tree: Tree | undefined, key: string) =>
  key.split('.').reduce<Text | Tree | undefined>((branch, step) => (branch as Tree)?.[step], tree);

function written(found: Text | Tree | undefined): Text | undefined {
  if (typeof found === 'string') return found || undefined;
  return isPlural(found) && found.other ? found : undefined;
}

export const textIn = (lang: string, key: string) => written(at(trees[lang], key));
export const branchIn = (lang: string, key: string) => at(trees[lang], key) as Tree | undefined;
export const countryTextIn = (lang: string, slug: string, key: string) => {
  const text = written(at(countryFiles[lang]?.[slug], key));
  return typeof text === 'string' ? text : undefined;
};

function keysOf(tree: Tree, before = ''): string[] {
  return Object.entries(tree).flatMap(([step, value]) => {
    const key = before + step;
    return typeof value === 'string' || isPlural(value) ? key : keysOf(value as Tree, `${key}.`);
  });
}

export const ENGLISH_KEYS = keysOf(trees.en);
export const isComplete = (lang: string) => ENGLISH_KEYS.every((key) => textIn(lang, key));

const wanted = (import.meta.env.CHIAKI_PREVIEW ?? '').split(',');
export const languages = SITE_LANGUAGES.map(({ code, name, state }) => ({
  code,
  name,
  state,
  ready: !state || wanted.includes(code),
}));
export const readyLanguages = languages.filter(({ ready }) => ready).map(({ code }) => code);
export const languagePaths = readyLanguages.map((code) => ({ params: { lang: pathOf(code) } }));
