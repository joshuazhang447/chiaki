import changes from './changes.json';
import countries from './countries.json';
import { pages } from './pages.ts';

const nameOf = Object.fromEntries(countries.map(({ code, name }) => [code, name]));
const FIRST_SENTENCE = /^(.*?[a-z0-9][a-z0-9)"]+)\.\s+(?=[A-Z])(.*)$/;

const typeset = (text: string) => text.replace(/"([^"]+)"/g, '“$1”').replaceAll("'", '’');

export const stories = changes.map(({ entry, country, date, kind, text, sources }) => {
  const [, first, rest = ''] = text.match(FIRST_SENTENCE) ?? [];
  return {
    entry,
    code: country,
    href: `${pages[country]}#${entry}`,
    date,
    kind: kind as 'Gain' | 'Setback',
    text,
    sources,
    land: nameOf[country],
    headline: typeset(first ?? text.replace(/\.$/, '')),
    rest: typeset(rest),
    year: Number(date.slice(-4)),
  };
});

export type Story = (typeof stories)[number];

export const gains = stories.filter(({ kind }) => kind === 'Gain').length;
export const setbacks = stories.length - gains;
