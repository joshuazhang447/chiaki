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
