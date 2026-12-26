import countries from './countries.json';
import legal from './legal.json';
import { bandOf } from './levels.ts';
import { pagesIn } from './pages.ts';
import places from './places.json';
import averages from './regions.json';
import { keyOf, perLanguage, siteIn } from './site.ts';

type Answer = [key: string, a: 0 | 1 | 2 | null];

const PART_SIZES = { A: 20, B: 20, C: 15, D: 20, E: 15, F: 10, G: 35, H: 30, I: 20, J: 15 };
export const LAW_PARTS = 6;

const LAWS = ['gender', 'care', 'work', 'limits', 'relations'] as const;

const ANSWERS: Record<string, Answer> = {
  'Yes, no restrictions': ['yes-no-restrictions', 2],
  'Yes, after surgery': ['after-surgery', 1],
  'Yes, with diagnosis': ['with-diagnosis', 1],
  No: ['no', 0],
  Legal: ['legal', 2],
  'Legal, but restricted for minors': ['restricted-for-minors', 1],
  'Legal, but banned for minors': ['banned-for-minors', 1],
  Restricted: ['restricted', 1],
  Banned: ['banned', 0],
  'N/A': ['not-known', null],
  'Gender identity and orientation': ['identity-and-orientation', 2],
  'Gender identity only': ['identity-only', 2],
  'Orientation only': ['orientation-only', 0],
  'No protections': ['no-protection', 0],
  'No censorship': ['no-censorship', 2],
  'State-enforced': ['state-censorship', 0],
  'Fine as punishment': ['fine', 0],
  'Imprisonment as punishment': ['prison', 0],
  'Death penalty as punishment': ['death', 0],
  'Other punishment': ['punished', 0],
  'Illegal (imprisonment as punishment)': ['illegal-prison', 0],
  'Illegal (up to life in prison as punishment)': ['illegal-life', 0],
  'Illegal (death penalty as punishment)': ['illegal-death', 0],
  'Male illegal, female legal': ['illegal-for-men', 0],
  'Male illegal, female uncertain': ['unclear-for-women', 0],
  'Varies by Region': ['region', 1],
  Ambiguous: ['unclear', 1],
};

type Details = { rank: number; region: number; parts: number[]; byHand?: number[] };
const details = places as Record<string, Details>;
const laws = legal as Record<string, Record<(typeof LAWS)[number] | 'equaldex', string>>;

const ranked = countries.toSorted((a, b) => details[a.code].rank - details[b.code].rank);
const APART = 20;

export const atlasIn = perLanguage((lang) => {
  const { t, names } = siteIn(lang);
  const pages = pagesIn(lang);
  const parts = Object.entries(PART_SIZES).map(([letter, max]) => ({
    letter,
    max,
    name: t(`scores.parts.${letter}`),
  }));

  const atlas = ranked.map((country) => {
    const { rank, region, parts: values, byHand = [] } = details[country.code];
    return {
      ...country,
      english: country.name,
      name: names[country.code],
      rank,
      region,
      href: pages[country.code],
      parts: values.map((value, part) => ({
        value,
        level: bandOf((value / parts[part].max) * 100),
        byHand: byHand.includes(part),
      })),
      laws: LAWS.map((key) => {
        const [answer, a] = ANSWERS[laws[country.code][key]];
        return { text: t(`countries.answers.${answer}`), a };
      }),
      equaldex: `https://www.equaldex.com/region/${laws[country.code].equaldex}`,
    };
  });

  const gap = ({ law, life }: (typeof atlas)[number]) => law - life;
  return {
    atlas,
    parts,
    laws: LAWS.map((key) => ({ key, name: t(`countries.lawNames.${key}`) })),
    regions: averages.map((region, i) => ({
      ...region,
      key: keyOf(region.name),
      name: t(`words.regions.${keyOf(region.name)}`),
      places: atlas.filter((place) => place.region === i),
    })),
    betterLaws: atlas.filter((place) => gap(place) >= APART).sort((a, b) => gap(b) - gap(a)),
    kinderThanLaws: atlas.filter((place) => gap(place) <= -APART).sort((a, b) => gap(a) - gap(b)),
  };
});

export type Place = ReturnType<typeof atlasIn>['atlas'][number];
