import { getCollection } from 'astro:content';
import { localePath, type Locale } from '../config/site';
import { selectTranslatedEntries, translationGroup } from './translations';

export async function getNews(locale: Locale, includeDrafts = import.meta.env.DEV) {
  return selectTranslatedEntries(await getCollection('news'), locale, includeDrafts)
    .sort((a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id));
}
export const newsPath = (id: string, locale: Locale) => `${localePath(locale)}news/${translationGroup(id)}/`;
