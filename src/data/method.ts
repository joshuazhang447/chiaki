type Step = [range: string, share: number, says: string];

interface Part {
  letter: string;
  how: 'Computed' | 'Assessed';
  says: string;
  steps?: Step[];
}

export const METHOD: Part[] = [
  {
    letter: 'A',
    how: 'Computed',
    says: 'Based on the ILGA World Database and Equaldex: whether legal gender can be changed, whether surgery or a diagnosis is required, whether self-declaration is accepted, and whether minors have access.',
  },
  {
    letter: 'B',
    how: 'Assessed',
    says: 'Access to gender-affirming care in practice.',
    steps: [
      ['18 to 20', 95, 'Public and accessible'],
      ['14 to 17', 78, 'Public, with long waits or gatekeeping'],
      ['9 to 13', 55, 'Legal, but not available everywhere'],
      ['5 to 8', 33, 'Rarely available'],
      ['1 to 4', 13, 'Almost unavailable'],
      ['0', 0, 'Banned'],
    ],
  },
  {
    letter: 'C',
    how: 'Computed',
    says: 'Based on Equaldex: whether discrimination law and hate crime law cover gender identity.',
  },
  {
    letter: 'D',
    how: 'Assessed',
    says: 'The extent to which the state targets trans people.',
    steps: [
      ['20', 100, 'No targeting'],
      ['15', 75, 'Not a crime, but hostile rules'],
      ['10', 50, 'Targeted policies or police harassment'],
      ['5', 25, 'Widespread arrests'],
      ['0 to 3', 8, 'Being trans is a crime or is persecuted'],
    ],
  },
  {
    letter: 'E',
    how: 'Computed',
    says: 'Based on Freedom in the World 2026, ILGA data on freedom of speech and Equaldex data on censorship.',
  },
  {
    letter: 'F',
    how: 'Assessed',
    says: 'The overall trend since 2023.',
    steps: [
      ['10', 100, 'Strong progress'],
      ['5', 50, 'No change'],
      ['0', 0, 'Rapid decline'],
    ],
  },
  {
    letter: 'G',
    how: 'Computed',
    says: 'Based on the Global Acceptance Index 2017 to 2020 of the Williams Institute and the Equaldex index of opinion surveys. Where no survey exists, the regional average is used.',
  },
  {
    letter: 'H',
    how: 'Assessed',
    says: 'Based on murder monitoring, police violence and reported attacks.',
  },
  {
    letter: 'I',
    how: 'Assessed',
    says: 'Based on evidence about work, school, housing and family life.',
  },
  {
    letter: 'J',
    how: 'Assessed',
    says: 'Based on organisations, Pride events, public figures and safe spaces.',
  },
];

export const LINKS = { opened: 3379, silent: 159, gone: 29, archived: 156 };
export const WEAK = { reference: 401, headline: 20 };
export const LOWERED = 76;
export const BY_HAND = 35;
export const MEMBERS = 193;
export const OTHERS = ['VAT', 'PSE', 'TWN', 'XKX', 'HKG', 'MAC'];
