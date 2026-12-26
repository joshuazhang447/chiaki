import type { Site } from './site.ts';

export const navIn = ({ t, link }: Site) => [
  { href: link('/'), label: t('menu.nav.map') },
  { href: link('/news/'), label: t('menu.nav.news') },
  { href: link('/countries/'), label: t('menu.nav.countries') },
];
