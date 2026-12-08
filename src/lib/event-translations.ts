import type { z } from 'astro/zod';
import type { eventSchema, eventTranslationSchema } from './content-schemas';
import type { Locale } from '../config/site';
import { translationGroup } from './translations.ts';

type English = z.output<typeof eventSchema>;
type Translation = z.output<typeof eventTranslationSchema>;

/** Resolve one event per folder; translations inherit shared facts and optional copy. */
export function resolveEventEntries<T extends { id: string; data: English | Translation; body?: string }>(
  entries: T[], locale: Locale, includeDrafts: boolean,
) {
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  for (const entry of entries) {
    const group = translationGroup(entry.id);
    if (entry.id !== `${group}/${entry.data.locale}`) throw new Error(`Event filename and locale must match: ${entry.id}`);
    if (byId.get(`${group}/en`)?.data.locale !== 'en') throw new Error(`Event "${group}" needs en.md.`);
  }
  return entries.flatMap(entry => {
    if (entry.data.locale !== 'en' || (entry.data.draft && !includeDrafts)) return [];
    const id = translationGroup(entry.id);
    const candidate = byId.get(`${id}/${locale}`);
    const translated = candidate && candidate.data.locale !== 'en' && (includeDrafts || !candidate.data.draft) ? candidate : undefined;
    const data = {
      ...entry.data,
      title: translated?.data.title ?? entry.data.title,
      description: translated?.data.description ?? entry.data.description,
      tagline: translated?.data.tagline ?? entry.data.tagline,
    };
    const contentEntry = translated?.body?.trim() ? translated : entry;
    return [{ id, data, contentEntry, contentLocale: contentEntry.data.locale, titleLocale: translated?.data.title ? locale : 'en' as Locale,
      taglineLocale: translated?.data.tagline !== undefined ? locale : 'en' as Locale,
      descriptionLocale: translated?.data.description !== undefined ? locale : 'en' as Locale }];
  });
}
