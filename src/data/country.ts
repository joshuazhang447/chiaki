import { atlas, type Place } from './atlas.ts';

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
}

const files = import.meta.glob<{ default: Country }>('./country/*.json', { eager: true });
const byCode = Object.fromEntries(
  Object.entries(files).map(([path, file]) => [path.slice(-8, -5), file.default]),
);

export const countries = atlas.map((place) => ({ place, country: byCode[place.code] }));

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
export const inText = ({ name }: Place) => (WITH_ARTICLE.has(name) ? `the ${name}` : name);

const ACTORS: Record<string, string> = {
  'Armed group': 'an armed group',
  Court: 'a court',
  'Employer or business': 'an employer or business',
  Family: 'family',
  'Government or officials': 'the government or officials',
  'Government or parliament': 'the government or parliament',
  'Group or mob': 'a group or mob',
  'Health service': 'a health service',
  'One or two people': 'one or two people',
  'Partner or former partner': 'a partner or former partner',
  'Police or state forces': 'police or state forces',
  'Religious leaders': 'religious leaders',
  'School or university': 'a school or university',
};

export function actor(who = '') {
  if (!who) return '';
  if (who === 'Not stated') return 'who acted is not stated';
  if (who === 'In state custody') return 'in state custody';
  return `by ${who
    .split(', ')
    .map((one) => ACTORS[one])
    .join(', ')}`;
}

export const yearOf = ({ date }: Event) => Number(date.match(/\d{4}/)?.[0]);
export const typeset = (text: string) =>
  text
    .replace(/(^|[\s([])"/g, '$1“')
    .replace(/"/g, '”')
    .replaceAll("'", '’');
