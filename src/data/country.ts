import { atlasIn } from './atlas.ts';
import { slugOf } from './pages.ts';
import { keyOf, perLanguage, type Site } from './site.ts';
import { countryTextIn } from './translations.ts';

export type Kind = 'Gain' | 'Setback' | 'Mixed' | 'Status';

export interface Event {
  id: string;
  date: string;
  kind: Kind;
  topic: string;
  text: string;
  who?: string;
  weak?: 'reference' | 'headline';
  upcoming?: boolean;
  spoken?: string;
  own?: boolean;
  sources: number[];
}

export interface Source {
  n: number;
  url: string;
  title: string;
  publisher: string;
  date?: string;
  archive?: string;
  test?: 'ok' | 'gone' | 'blocked';
}

export interface Note {
  text: string;
  part?: number;
  from?: number;
  to?: number;
  hand?: [string, number][];
}

export interface State {
  name: string;
  risk: string;
  policy: string;
  score: number;
  level: number;
}

export interface Killings {
  total: number;
  since?: string;
  byYear?: [number, number][];
  other?: number;
  records: { date: string; place: string; how: string; url: string }[];
}

export interface Country {
  entries: number;
  years: string;
  who: string;
  note: string;
  few: string;
  law: string;
  life: string;
  events: Event[];
  killings?: Killings;
  indicators: Record<string, string>;
  polls?: { asked: string; year: number; answers: [string, number][] }[];
  pollSource?: string;
  sources: Source[];
  notes?: Note[];
  decided?: string;
  line?: number;
  states?: State[];
  inEnglish?: string[];
}

const files = import.meta.glob<{ default: Country }>('./country/*.json', { eager: true });
const byCode = Object.fromEntries(
  Object.entries(files).map(([path, file]) => [path.slice(-8, -5), file.default]),
);

function translate(lang: string, slug: string, country: Country): Country {
  if (lang === 'en') return country;
  const inEnglish: string[] = [];
  const own = (key: string, english: string) => {
    const text = countryTextIn(lang, slug, key);
    if (!text) inEnglish.push(key);
    return text ?? english;
  };
  return {
    ...country,
    inEnglish,
    note: own('note', country.note),
    law: own('law', country.law),
    life: own('life', country.life),
    decided: country.decided && own('decided', country.decided),
    events: country.events.map((event) => {
      const text = countryTextIn(lang, slug, `events.${event.id}`);
      return text ? { ...event, text, own: true } : { ...event, spoken: 'en' };
    }),
    notes: country.notes?.map((note, i) => ({ ...note, text: own(`notes.${i + 1}`, note.text) })),
  };
}

export const countriesIn = perLanguage((lang) =>
  atlasIn(lang).atlas.map((place) => ({
    place,
    country: translate(lang, slugOf(place.english), byCode[place.code]),
  })),
);

export function actor({ t }: Site, who = '') {
  if (!who) return '';
  if (who === 'Not stated') return t('words.notStated');
  if (who === 'In state custody') return t('words.inCustody');
  const actors = who.split(', ').map((one) => t(`words.actors.${keyOf(one)}`));
  return t('words.by', { who: actors.join(', ') });
}

export function actorsLine({ t }: Site, who: string) {
  const listed = [...who.replace(/^[^:]*: /, '').matchAll(/([^,(]+) \((\d+)\)/g)];
  const actors = listed.map(
    ([, name, count]) => `${t(`words.actorsInList.${keyOf(name)}`)} (${count})`,
  );
  return t('country.evidence.actors', { actors: actors.join(', ') });
}

export const yearOf = ({ date }: Event) => Number(date.match(/\d{4}/)?.[0]);
export const typeset = (text: string) =>
  text
    .replace(/(^|[\s([])"/g, '$1“')
    .replace(/"/g, '”')
    .replaceAll("'", '’');
