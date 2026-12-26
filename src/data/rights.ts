type Answer = [strength: 0 | 1 | 2 | null, short: string, more?: string];

interface Question {
  id: string;
  topic: string;
  key: string;
  answers: Record<string, Answer>;
}

const REGION: Answer = [1, 'depends', 'region'];
const UNCLEAR: Answer = [1, 'unclear', 'ambiguous'];
const UNKNOWN: Answer = [null, 'unknown', 'no-data'];

export const QUESTIONS: Question[] = [
  {
    id: 'gender',
    topic: 'documents',
    key: 'Change of legal gender',
    answers: {
      'Legal, no restrictions': [2, 'yes', 'no-restrictions'],
      'Legal, but requires surgery': [1, 'after-surgery'],
      'Legal, but requires medical diagnosis': [1, 'with-diagnosis'],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      Illegal: [0, 'no', 'illegal'],
    },
  },
  {
    id: 'third',
    topic: 'documents',
    key: 'Non-binary recognition',
    answers: {
      Recognized: [2, 'yes', 'in-law'],
      'Intersex only': [1, 'intersex'],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      'Not legally recognized': [0, 'no', 'not-in-law'],
      Unknown: UNKNOWN,
    },
  },
  {
    id: 'care',
    topic: 'health',
    key: 'Gender-affirming care',
    answers: {
      Legal: [2, 'yes', 'legal'],
      'Legal, but restricted for minors': [1, 'adults', 'minors-restricted'],
      'Legal, but banned for minors': [1, 'adults', 'minors-banned'],
      Restricted: [1, 'restricted'],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      Banned: [0, 'no', 'care-banned'],
      'N/A': UNKNOWN,
    },
  },
  {
    id: 'conversion',
    topic: 'health',
    key: 'Conversion practices',
    answers: {
      Banned: [2, 'yes', 'practices-banned'],
      'Sexual orientation only': [1, 'in-part', 'orientation'],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      'Not banned': [0, 'no', 'allowed'],
    },
  },
  {
    id: 'work',
    topic: 'protection',
    key: 'Work discrimination law covers',
    answers: {
      'Sexual orientation and gender identity': [2, 'yes', 'identity-and-orientation'],
      'Gender identity only': [2, 'yes', 'identity-only'],
      'Varies by Region': REGION,
      'Sexual orientation only': [0, 'no', 'orientation-only'],
      'No protections': [0, 'no', 'no-protection'],
    },
  },
  {
    id: 'hate',
    topic: 'protection',
    key: 'Hate crime law covers',
    answers: {
      'Sexual orientation and gender identity': [2, 'yes', 'identity-and-orientation'],
      'Protected in some contexts': [1, 'some-cases'],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      'Sexual orientation only': [0, 'no', 'orientation-only'],
      'No protections': [0, 'no', 'no-protection'],
      Unknown: UNKNOWN,
    },
  },
  {
    id: 'speech',
    topic: 'freedom',
    key: 'Limits on LGBTI topics',
    answers: {
      'No censorship': [2, 'yes', 'no-censorship'],
      'Varies by Region': REGION,
      'State-enforced': [0, 'no', 'state-censorship'],
      'Fine as punishment': [0, 'no', 'fine'],
      'Other punishment': [0, 'no', 'punished'],
      'Imprisonment as punishment': [0, 'no', 'prison'],
      'Death penalty as punishment': [0, 'no', 'death'],
    },
  },
  {
    id: 'relations',
    topic: 'freedom',
    key: 'Same-sex relations',
    answers: {
      Legal: [2, 'yes', 'relations-legal'],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      'Male illegal, female legal': [0, 'women', 'men'],
      'Male illegal, female uncertain': [0, 'no', 'men-unclear'],
      'Illegal (imprisonment as punishment)': [0, 'no', 'prison'],
      'Illegal (up to life in prison as punishment)': [0, 'no', 'life'],
      'Illegal (death penalty as punishment)': [0, 'no', 'death'],
    },
  },
];

export const TOPICS = [...new Set(QUESTIONS.map(({ topic }) => topic))];
