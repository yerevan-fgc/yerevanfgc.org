import { z } from 'astro/zod';
const localizedLabel = z.object({
  en: z.string().min(1), hy: z.string().min(1).optional(), ru: z.string().min(1).optional(),
}).transform(text => ({ en: text.en, hy: text.hy ?? text.en, ru: text.ru ?? text.en }));
const timeRange = z.string().trim().regex(/^(?:[01]\d|2[0-3]):[0-5]\d\s*[–—-]\s*(?:[01]\d|2[0-3]):[0-5]\d$/, 'Use a 24-hour range such as 15:00 – 20:00.').transform(value => value.replace(/\s*[–—-]\s*/, ' – ')).nullable();
export const eventSchema = z.object({
    locale: z.literal('en'), title: z.string().trim().min(1), description: z.string().trim().optional(), tagline: z.string().trim().optional(),
    eventStatus: z.enum(['EventScheduled', 'EventCancelled', 'EventPostponed', 'EventRescheduled']).default('EventScheduled'),
    draft: z.boolean().default(false), date: z.iso.date().nullable(), time: timeRange,
    venueId: z.string(), announcementUrl: z.url().optional(), poster: z.string().optional(),
    posterSize: z.object({ width: z.number().int().positive(), height: z.number().int().positive() }).optional(),
  }).superRefine((event, ctx) => {
    if (!event.draft && (!event.date || !event.time)) ctx.addIssue({ code: 'custom', message: 'Published events require a date and time range.' });
    if (event.time) {
      const [start, end] = event.time.split(' – ');
      if (end <= start) ctx.addIssue({ code: 'custom', path: ['time'], message: 'The end time must follow the start time on the same date.' });
    }
  });

// Translation files contain copy only; English owns scheduling and publication.
export const eventTranslationSchema = z.object({
  locale: z.enum(['hy', 'ru']), title: z.string().trim().min(1).optional(),
  description: z.string().trim().optional(), tagline: z.string().trim().optional(), draft: z.boolean().optional(),
}).strict();
export const eventContentSchema = z.union([eventSchema, eventTranslationSchema]);

// Local section links or public web URLs; no script/data URL targets.
const communityLink = z.object({
  label: localizedLabel,
  href: z.union([z.url({ protocol: /^https?$/ }), z.string().regex(/^#[a-z][a-z0-9-]*$/)]),
});
export const communitySchema = z.object({
  badges: z.array(communityLink),
});

export const gifSchema = z.object({
  file: z.string().regex(/^\/gif\/[^/]+\.webp$/i, 'Use an animated WebP file path under /gif/.'),
  name: z.string().min(1),
  source: z.url({ protocol: /^https?$/ }),
});

export const backgroundSchema = z.object({
  link: z.string().regex(/^\/backgrounds\/[^/]+\.(webp|png|jpe?g|gif)$/i),
  name: z.string().min(1),
});
