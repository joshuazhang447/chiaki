export const SITE_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français', state: 'soon' },
  { code: 'zh-Hant', name: '繁體中文', state: 'soon' },
  { code: 'es', name: 'Español', state: 'planned' },
  { code: 'ru', name: 'Русский', state: 'planned' },
  { code: 'ja', name: '日本語', state: 'planned' },
  { code: 'ar', name: 'العربية', state: 'planned' },
];

const RIGHT_TO_LEFT = new Set(['ar']);
const LOCALES: Record<string, string> = { en: 'en-US', ar: 'ar-u-nu-latn' };

export const pathOf = (code: string) => code.toLowerCase();
export const directionOf = (code: string) => (RIGHT_TO_LEFT.has(code) ? 'rtl' : 'ltr');
export const localeOf = (code: string) => LOCALES[code] ?? code;

const SCRIPTS: [RegExp, string][] = [
  [/[\u3040-\u30ff]/, 'ja'],
  [/[\uac00-\ud7af]/, 'ko'],
  [/[\u4e00-\u9fff]/, 'zh-Hans'],
  [/[\u0400-\u04ff]/, 'ru'],
  [/[پچژگ]/, 'fa'],
  [/[\u0600-\u06ff]/, 'ar'],
  [/[\u0370-\u03ff]/, 'el'],
  [/[\u0590-\u05ff]/, 'he'],
  [/[\u0e00-\u0e7f]/, 'th'],
  [/[\u10a0-\u10ff]/, 'ka'],
  [/[\u0530-\u058f]/, 'hy'],
  [/[\u0900-\u097f]/, 'hi'],
  [/[\u1780-\u17ff]/, 'km'],
];

export const languageOf = (text: string) => SCRIPTS.find(([script]) => script.test(text))?.[1];

export const usesScript = (language: string, texts: string[]) =>
  texts.some((text) => languageOf(text) === language);
