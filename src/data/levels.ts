export const LEVELS = [
  {
    name: 'Generally safe',
    range: '70 to 100',
    from: 70,
    says: 'Law and society mostly protect trans people. Attacks, hostility and long waits for care can still happen.',
  },
  {
    name: 'Stay and watch',
    range: '50 to 69',
    from: 50,
    says: 'Real rights exist, together with clear gaps, high violence or a negative trend. Follow the news and prepare options.',
  },
  {
    name: 'Leave eventually',
    range: '28 to 49',
    from: 28,
    says: 'Daily life may be possible, but documents, care, safety or community are missing or getting worse.',
  },
  {
    name: 'Leave as soon as possible',
    range: '0 to 27',
    from: 0,
    says: 'Prison, state violence or killings are a real risk. A trans person who can leave should plan it now.',
  },
];

export const SCORES = {
  overall: { name: 'Overall' },
  law: {
    name: 'The law',
    says: 'Legal recognition, access to hormones and surgery, protection laws, freedom from state targeting, free expression on trans topics, and the direction of change since 2023.',
    bands: [
      {
        title: 'Strong legal rights',
        says: 'Documents can usually be changed, the law covers discrimination, and the state rarely targets trans people.',
      },
      {
        title: 'Rights with gaps',
        says: 'Some rights exist, but changing documents or getting care is often hard.',
      },
      {
        title: 'Few or shrinking rights',
        says: 'Most places have little care, little legal protection and no simple way to change documents.',
      },
      {
        title: 'Hostile or criminalizing laws',
        says: 'The law gives almost no protection, and in most of these countries the state censors, arrests or punishes trans people.',
      },
    ],
  },
  life: {
    name: 'Daily life',
    says: 'Public attitudes, physical safety, daily life at work, school, home and with family, and community and visibility.',
    bands: [
      {
        title: 'Mostly accepted',
        says: 'Most trans people can live openly, with active communities and a lower risk of violence.',
      },
      {
        title: 'Mixed acceptance',
        says: 'Living openly is possible, but it can be hard at work, at school or at home.',
      },
      {
        title: 'Hard to live openly',
        says: 'Acceptance is low, and there is a clear risk of violence.',
      },
      {
        title: 'Dangerous to live openly',
        says: 'Acceptance is very low, the risk of violence is high, and there is almost no visible community.',
      },
    ],
  },
};

export const bandOf = (score: number) => LEVELS.findIndex((level) => score >= level.from);
