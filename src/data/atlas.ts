import countries from './countries.json';
import legal from './legal.json';
import { bandOf } from './levels.ts';
import { pages } from './pages.ts';
import places from './places.json';
import averages from './regions.json';

type Answer = { text: string; a: 0 | 1 | 2 | null };

export const PARTS = [
  { letter: 'A', name: 'Legal recognition', max: 20 },
  { letter: 'B', name: 'Healthcare', max: 20 },
  { letter: 'C', name: 'Protection law', max: 15 },
  { letter: 'D', name: 'Freedom from targeting', max: 20 },
  { letter: 'E', name: 'Free expression', max: 15 },
  { letter: 'F', name: 'Direction since 2023', max: 10 },
  { letter: 'G', name: 'Public attitudes', max: 35 },
  { letter: 'H', name: 'Physical safety', max: 30 },
  { letter: 'I', name: 'Daily life', max: 20 },
  { letter: 'J', name: 'Community and visibility', max: 15 },
];
export const LAW_PARTS = 6;

export const LAWS = [
  { key: 'gender', name: 'Changing legal gender' },
  { key: 'care', name: 'Gender-affirming care' },
  { key: 'work', name: 'Protection at work' },
  { key: 'limits', name: 'Speaking about it' },
  { key: 'relations', name: 'Same-sex relations' },
] as const;

const ANSWERS: Record<string, Answer> = {
  'Yes, no restrictions': { text: 'Yes, no restrictions', a: 2 },
  'Yes, after surgery': { text: 'Only after surgery', a: 1 },
  'Yes, with diagnosis': { text: 'Only with a diagnosis', a: 1 },
  No: { text: 'No', a: 0 },
  Legal: { text: 'Legal', a: 2 },
  'Legal, but restricted for minors': { text: 'Legal, restricted for minors', a: 1 },
  'Legal, but banned for minors': { text: 'Legal, banned for minors', a: 1 },
  Restricted: { text: 'Restricted', a: 1 },
  Banned: { text: 'Banned', a: 0 },
  'N/A': { text: 'Not known', a: null },
  'Gender identity and orientation': { text: 'Gender identity and orientation', a: 2 },
  'Gender identity only': { text: 'Only gender identity', a: 2 },
  'Orientation only': { text: 'Orientation, not gender identity', a: 0 },
  'No protections': { text: 'No protection', a: 0 },
  'No censorship': { text: 'No censorship', a: 2 },
  'State-enforced': { text: 'State censorship', a: 0 },
  'Fine as punishment': { text: 'Punished with a fine', a: 0 },
  'Imprisonment as punishment': { text: 'Punished with prison', a: 0 },
  'Death penalty as punishment': { text: 'Punished with death', a: 0 },
  'Other punishment': { text: 'Punished', a: 0 },
  'Illegal (imprisonment as punishment)': { text: 'Illegal, prison', a: 0 },
  'Illegal (up to life in prison as punishment)': { text: 'Illegal, up to life in prison', a: 0 },
  'Illegal (death penalty as punishment)': { text: 'Illegal, death penalty', a: 0 },
  'Male illegal, female legal': { text: 'Illegal for men, legal for women', a: 0 },
  'Male illegal, female uncertain': { text: 'Illegal for men, unclear for women', a: 0 },
  'Varies by Region': { text: 'Depends on the region', a: 1 },
  Ambiguous: { text: 'Unclear', a: 1 },
};

type Details = { rank: number; region: number; parts: number[]; byHand?: number[] };
const details = places as Record<string, Details>;
const laws = legal as Record<string, Record<(typeof LAWS)[number]['key'] | 'equaldex', string>>;

const ranked = countries.toSorted((a, b) => details[a.code].rank - details[b.code].rank);

export const atlas = ranked.map((country) => {
  const { rank, region, parts, byHand = [] } = details[country.code];
  return {
    ...country,
    rank,
    region,
    href: pages[country.code],
    parts: parts.map((value, part) => ({
      value,
      level: bandOf((value / PARTS[part].max) * 100),
      byHand: byHand.includes(part),
    })),
    laws: LAWS.map(({ key }) => ANSWERS[laws[country.code][key]]),
    equaldex: `https://www.equaldex.com/region/${laws[country.code].equaldex}`,
  };
});

export type Place = (typeof atlas)[number];

export const regions = averages.map((region, i) => ({
  ...region,
  places: atlas.filter((place) => place.region === i),
}));

const APART = 20;
const gap = ({ law, life }: Place) => law - life;
export const betterLaws = atlas
  .filter((place) => gap(place) >= APART)
  .sort((a, b) => gap(b) - gap(a));
export const kinderThanLaws = atlas
  .filter((place) => gap(place) <= -APART)
  .sort((a, b) => gap(a) - gap(b));
