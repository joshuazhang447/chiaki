type Step = [from: number, says: string];

const WORDS: Record<string, Step[]> = {
  A: [
    [16, 'Few or no barriers'],
    [10, 'Possible, with conditions'],
    [5, 'Hard to get'],
    [1, 'Only in rare cases, if at all'],
    [0, 'No legal process'],
  ],
  B: [
    [18, 'Public and accessible'],
    [14, 'Public, with long waits or gatekeeping'],
    [9, 'Legal, but not available everywhere'],
    [5, 'Rarely available'],
    [1, 'Almost unavailable'],
    [0, 'Banned or not available'],
  ],
  C: [
    [11, 'Broad protection in law'],
    [8, 'Some protection in law'],
    [3, 'Little protection in law'],
    [1, 'Almost no protection'],
    [0, 'No protection'],
  ],
  D: [
    [16, 'Little or no targeting by the state'],
    [13, 'Some targeting by the state'],
    [8, 'Targeted policies or police harassment'],
    [4, 'Hostile laws, arrests or raids'],
    [0, 'Being trans is a crime or is persecuted'],
  ],
  E: [
    [13, 'Few or no limits on speech'],
    [11, 'Some limits on speech'],
    [8, 'Clear limits on speech'],
    [5, 'Strong limits on speech'],
    [0, 'Heavy censorship or punishment'],
  ],
  F: [
    [9, 'Strong progress'],
    [7, 'Getting better'],
    [6, 'Slightly better'],
    [5, 'No change'],
    [4, 'Slightly worse'],
    [2, 'Getting worse'],
    [0, 'Rapid decline'],
  ],
  G: [
    [25, 'Broad acceptance'],
    [18, 'Moderate acceptance'],
    [14, 'Limited acceptance'],
    [10, 'Little acceptance'],
    [0, 'Very little acceptance'],
  ],
  H: [
    [21, 'Fairly low risk of violence'],
    [15, 'Some risk of violence'],
    [9, 'Clear risk of violence'],
    [4, 'High risk of violence'],
    [0, 'Extreme risk of violence'],
  ],
  I: [
    [14, 'Living openly is mostly possible'],
    [10, 'Living openly can be hard'],
    [6, 'Living openly is hard'],
    [3, 'Living openly is very hard'],
    [0, 'Living openly is almost impossible'],
  ],
  J: [
    [11, 'Active, visible community'],
    [8, 'Some visible community'],
    [5, 'Little visible community'],
    [1, 'Almost no visible community'],
    [0, 'No visible community'],
  ],
};

export const stepsOf = (letter: string, max: number) =>
  WORDS[letter].map(([from, says], i, all) => ({
    from,
    to: i ? all[i - 1][0] - 1 : max,
    says,
  }));

export const inWords = (letter: string, value: number) =>
  WORDS[letter].find(([from]) => value >= from)![1];
