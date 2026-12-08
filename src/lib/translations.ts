import type { Locale } from '../config/site';

export function translationGroup(id: string): string {
  return id.slice(0, id.lastIndexOf('/'));
}

/** Pick one visible entry per post, preferring the page language over English. */
export function selectTranslatedEntries<T extends { id: string; data: { locale: Locale; draft: boolean } }>(
  entries: T[], locale: Locale, includeDrafts: boolean,
): T[] {
  const selected = new Map<string, T>();
  for (const entry of entries) {
    if ((!includeDrafts && entry.data.draft) || (entry.data.locale !== locale && entry.data.locale !== 'en')) continue;
    const key = translationGroup(entry.id);
    if (!selected.has(key) || entry.data.locale === locale) selected.set(key, entry);
  }
  return [...selected.values()];
}
