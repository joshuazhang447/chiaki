export type Text = string | Record<string, string>;
export type Values = Record<string, string | number>;

export const isPlural = (text: unknown): text is Record<string, string> =>
  typeof text === 'object' && text !== null && 'other' in text;

export function fill(text: Text, values: Values, lang: string) {
  let chosen = text;
  if (isPlural(chosen)) {
    const form = new Intl.PluralRules(lang).select(Number(values.count));
    chosen = chosen[form] || chosen.other;
  }
  return String(chosen).replace(/\{(\w+)\}/g, (whole, name) => String(values[name] ?? whole));
}
