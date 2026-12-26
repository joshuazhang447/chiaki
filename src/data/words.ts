import type { Site } from './site.ts';

const STEPS: Record<string, number[]> = {
  A: [16, 10, 5, 1, 0],
  B: [18, 14, 9, 5, 1, 0],
  C: [11, 8, 3, 1, 0],
  D: [16, 13, 8, 4, 0],
  E: [13, 11, 8, 5, 0],
  F: [9, 7, 6, 5, 4, 2, 0],
  G: [25, 18, 14, 10, 0],
  H: [21, 15, 9, 4, 0],
  I: [14, 10, 6, 3, 0],
  J: [11, 8, 5, 1, 0],
};

const says = ({ t }: Site, letter: string, from: number) => t(`scores.steps.${letter}.${from}`);

export const stepsOf = (site: Site, letter: string, max: number) =>
  STEPS[letter].map((from, i, all) => ({
    from,
    to: i ? all[i - 1] - 1 : max,
    says: says(site, letter, from),
  }));

export const inWords = (site: Site, letter: string, value: number) =>
  says(
    site,
    letter,
    STEPS[letter].find((from) => value >= from)!,
  );
