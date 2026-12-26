import type { Site } from './site.ts';

export const LEVELS = [
  { id: 'safe', from: 70 },
  { id: 'watch', from: 50 },
  { id: 'later', from: 28 },
  { id: 'soon', from: 0 },
];

export const BANDS: Record<string, string[]> = {
  law: ['strong', 'gaps', 'few', 'hostile'],
  life: ['accepted', 'mixed', 'hard', 'dangerous'],
};

export const bandOf = (score: number) => LEVELS.findIndex((level) => score >= level.from);

export const levelsIn = ({ t }: Pick<Site, 't'>) =>
  LEVELS.map(({ id, from }) => ({
    from,
    name: t(`scores.levels.${id}.name`),
    range: t(`scores.levels.${id}.range`),
    says: t(`scores.levels.${id}.says`),
  }));

export const bandsIn = ({ t }: Pick<Site, 't'>, score: string) =>
  BANDS[score].map((id) => ({
    title: t(`scores.scores.${score}.bands.${id}.title`),
    says: t(`scores.scores.${score}.bands.${id}.says`),
  }));
