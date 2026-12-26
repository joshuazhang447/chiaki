import type { Text } from './fill.ts';
import { BANDS, LEVELS } from './levels.ts';
import type { Site } from './site.ts';
import { textIn } from './translations.ts';

const KEYS = [
  'menu.search.none',
  'words.research',
  'words.copy.done',
  'words.copy.failed',
  'words.copy.sources',
  'words.copy.archived',
  'words.copy.usedIn',
  'words.copy.usedForAll',
  'words.copy.from',
  'countries.list.more',
  'country.evidence.showing',
  'country.evidence.showingSome',
  'country.evidence.moreCount',
  'country.evidence.showAgain',
  'country.sources.match',
  'country.sources.showing',
  'front.map.state',
  'front.map.no3d',
  'front.map.stopped',
  'front.map.slow',
  'front.map.failed',
  ...LEVELS.map(({ id }) => `scores.levels.${id}.name`),
  ...Object.entries(BANDS).flatMap(([score, bands]) =>
    bands.map((band) => `scores.scores.${score}.bands.${band}.title`),
  ),
];

export function browserWords({ lang, names }: Site) {
  const words: Record<string, Text | undefined> = Object.fromEntries(
    KEYS.map((key) => [key, textIn(lang, key) ?? textIn('en', key)]),
  );
  const missing = KEYS.find((key) => !words[key]);
  if (missing) throw new Error(`There is no English text for "${missing}"`);
  return JSON.stringify({
    lang,
    words,
    names: lang === 'en' ? undefined : names,
  }).replaceAll('<', '\\u003c');
}
