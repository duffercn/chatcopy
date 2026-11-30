import en from "../../_locales/en/messages.json";

/** Localized UI text via chrome.i18n, falling back to English outside the extension. */
export function t(key, substitutions = [], i18n = globalThis.chrome?.i18n) {
  const subs = [].concat(substitutions).map(String);
  const localized = i18n?.getMessage?.(key, subs);
  if (localized) return localized;
  const entry = en[key];
  if (!entry) return key;
  return entry.message.replace(/\$([A-Z_]+)\$/g, (match, name) => {
    const position = entry.placeholders?.[name.toLowerCase()]?.content;
    const index = position ? Number(position.slice(1)) - 1 : -1;
    return index >= 0 && index < subs.length ? subs[index] : match;
  });
}
