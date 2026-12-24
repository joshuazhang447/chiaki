type Answer = [strength: 0 | 1 | 2 | null, short: string, more: string];

interface Question {
  topic: string;
  ask: string;
  key: string;
  answers: Record<string, Answer>;
}

const REGION: Answer = [1, 'It depends', 'on the region'];
const UNCLEAR: Answer = [1, 'Unclear', 'The law is ambiguous'];
const UNKNOWN: Answer = [null, 'Not known', 'No data'];

export const QUESTIONS: Question[] = [
  {
    topic: 'My documents',
    ask: 'Can I change my legal gender?',
    key: 'Change of legal gender',
    answers: {
      'Legal, no restrictions': [2, 'Yes', 'No restrictions'],
      'Legal, but requires surgery': [1, 'Only after surgery', ''],
      'Legal, but requires medical diagnosis': [1, 'Only with a diagnosis', ''],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      Illegal: [0, 'No', 'It is illegal'],
    },
  },
  {
    topic: 'My documents',
    ask: 'Is there a third gender option?',
    key: 'Non-binary recognition',
    answers: {
      Recognized: [2, 'Yes', 'In law'],
      'Intersex only': [1, 'Only for intersex people', ''],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      'Not legally recognized': [0, 'No', 'Not in law'],
      Unknown: UNKNOWN,
    },
  },
  {
    topic: 'My health',
    ask: 'Can I get gender-affirming care?',
    key: 'Gender-affirming care',
    answers: {
      Legal: [2, 'Yes', 'It is legal'],
      'Legal, but restricted for minors': [1, 'Yes, for adults', 'Restricted for minors'],
      'Legal, but banned for minors': [1, 'Yes, for adults', 'Banned for minors'],
      Restricted: [1, 'Restricted', ''],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      Banned: [0, 'No', 'It is banned'],
      'N/A': UNKNOWN,
    },
  },
  {
    topic: 'My health',
    ask: 'Are conversion practices banned?',
    key: 'Conversion practices',
    answers: {
      Banned: [2, 'Yes', 'They are banned'],
      'Sexual orientation only': [1, 'In part', 'Only for sexual orientation'],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      'Not banned': [0, 'No', 'Still allowed'],
    },
  },
  {
    topic: 'My protection',
    ask: 'Does the law protect me at work?',
    key: 'Work discrimination law covers',
    answers: {
      'Sexual orientation and gender identity': [2, 'Yes', 'Gender identity and orientation'],
      'Gender identity only': [2, 'Yes', 'Only gender identity'],
      'Varies by Region': REGION,
      'Sexual orientation only': [0, 'No', 'Only sexual orientation'],
      'No protections': [0, 'No', 'No protection'],
    },
  },
  {
    topic: 'My protection',
    ask: 'Does hate crime law cover me?',
    key: 'Hate crime law covers',
    answers: {
      'Sexual orientation and gender identity': [2, 'Yes', 'Gender identity and orientation'],
      'Protected in some contexts': [1, 'In some cases', ''],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      'Sexual orientation only': [0, 'No', 'Only sexual orientation'],
      'No protections': [0, 'No', 'No protection'],
      Unknown: UNKNOWN,
    },
  },
  {
    topic: 'My freedom',
    ask: 'Can people speak openly about it?',
    key: 'Limits on LGBTI topics',
    answers: {
      'No censorship': [2, 'Yes', 'No censorship'],
      'Varies by Region': REGION,
      'State-enforced': [0, 'No', 'State censorship'],
      'Fine as punishment': [0, 'No', 'It can mean a fine'],
      'Other punishment': [0, 'No', 'It can be punished'],
      'Imprisonment as punishment': [0, 'No', 'It can mean prison'],
      'Death penalty as punishment': [0, 'No', 'It can mean the death penalty'],
    },
  },
  {
    topic: 'My freedom',
    ask: 'Are same-sex relations legal?',
    key: 'Same-sex relations',
    answers: {
      Legal: [2, 'Yes', 'They are legal'],
      'Varies by Region': REGION,
      Ambiguous: UNCLEAR,
      'Male illegal, female legal': [0, 'Only for women', 'Illegal for men'],
      'Male illegal, female uncertain': [0, 'No', 'Illegal for men, unclear for women'],
      'Illegal (imprisonment as punishment)': [0, 'No', 'It can mean prison'],
      'Illegal (up to life in prison as punishment)': [0, 'No', 'It can mean life in prison'],
      'Illegal (death penalty as punishment)': [0, 'No', 'It can mean the death penalty'],
    },
  },
];

export const TOPICS = [...new Set(QUESTIONS.map(({ topic }) => topic))];
