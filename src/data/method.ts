interface Part {
  letter: string;
  how: 'Computed' | 'Assessed';
  says: string;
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

export const LINKS = { opened: 3383, silent: 159, gone: 29, archived: 156 };
export const WEAK = { reference: 401, headline: 20 };
export const LOWERED = 76;
export const BY_HAND = 35;
export const MEMBERS = 193;
export const OTHERS = ['VAT', 'PSE', 'TWN', 'XKX', 'HKG', 'MAC'];
