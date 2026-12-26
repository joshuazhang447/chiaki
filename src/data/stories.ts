import changes from './changes.json';
import countries from './countries.json';
import { pagesIn, slugOf } from './pages.ts';
import { perLanguage, siteIn } from './site.ts';
import { countryTextIn } from './translations.ts';

const englishName = Object.fromEntries(countries.map(({ code, name }) => [code, name]));
const FIRST_SENTENCE = /^(.*?[a-z0-9][a-z0-9)"]+)\.\s+(?=[A-Z])(.*)$/;
const FIRST_SENTENCE_ELSEWHERE = /^(.+?[^\s.]{2})(?:[.؟?!]\s+|[。？！]\s*)(.+)$/;

const typeset = (text: string) => text.replace(/"([^"]+)"/g, '“$1”').replaceAll("'", '’');

export const storiesIn = perLanguage((lang) => {
  const { names, date: dateOf } = siteIn(lang);
  const pages = pagesIn(lang);
  return changes.map(({ entry, country, date, kind, text, sources }) => {
    const own = countryTextIn(lang, slugOf(englishName[country]), `events.${entry}`);
    const shown = own ?? text;
    const [, first, rest = ''] = shown.match(own ? FIRST_SENTENCE_ELSEWHERE : FIRST_SENTENCE) ?? [];
    const headline = first ?? shown.replace(/[.。]$/, '');
    return {
      entry,
      code: country,
      href: `${pages[country]}#${entry}`,
      date: dateOf(date),
      kind: kind as 'Gain' | 'Setback',
      text: shown,
      spoken: lang === 'en' || own ? undefined : 'en',
      sources,
      land: names[country],
      headline: own ? headline : typeset(headline),
      rest: own ? rest : typeset(rest),
      year: Number(date.slice(-4)),
    };
  });
});

export type Story = ReturnType<typeof storiesIn>[number];

export const STORIES = changes.length;
export const GAINS = changes.filter(({ kind }) => kind === 'Gain').length;
export const SETBACKS = STORIES - GAINS;
