import type { APIRoute } from 'astro';
import { site, locales, localePath } from '../config/site';
import { getEvents } from '../lib/event-content';
import { getNews } from '../lib/news-content';
import { translationGroup } from '../lib/translations';
export const GET: APIRoute = async () => {
  const events = await getEvents('en', false);
  const newsByLocale = await Promise.all(locales.map(async locale => [locale, await getNews(locale, false)] as const));
  const news = new Map(newsByLocale);
  const urls = locales.filter(locale => site.published[locale]).flatMap(locale => ['', 'events/', 'news/', ...events.map(event => `events/${event.id}/`), ...(news.get(locale) ?? []).map(entry => `news/${translationGroup(entry.id)}/`)].map(path => `<url><loc>${new URL(localePath(locale) + path, site.url).href}</loc></url>`)).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
