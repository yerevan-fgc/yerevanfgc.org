import { getCollection } from 'astro:content';
import { site, localePath, type Locale } from '../config/site';
import { eventTimestamps } from './events';
import { resolveEventEntries } from './event-translations';

export async function getEvents(locale: Locale, includeDrafts = import.meta.env.DEV) {
  return resolveEventEntries(await getCollection('events'), locale, includeDrafts);
}
export type EventEntry = Awaited<ReturnType<typeof getEvents>>[number];
export const eventPath = (id: string, locale: Locale) => `${localePath(locale)}events/${id}/`;

export function eventStructuredData(event: EventEntry, locale: Locale) {
  const data = event.data;
  const timing = eventTimestamps(data, site.timezone);
  if (data.draft || !timing) return undefined;
  if (data.venueId !== site.venue.id) throw new Error(`Unknown venue "${data.venueId}" in event "${event.id}".`);
  return {
    '@context': 'https://schema.org', '@type': 'Event', name: data.title,
    ...(data.description ? { description: data.description } : {}),
    startDate: timing.start, endDate: timing.end,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: `https://schema.org/${data.eventStatus}`,
    organizer: { '@type': 'Organization', name: site.name, url: site.url },
    location: { '@type': 'Place', name: site.venue.name, address: site.venue.address },
    url: new URL(eventPath(event.id, locale), site.url).href,
    ...(data.poster ? { image: new URL(data.poster, site.url).href } : {}),
  };
}
