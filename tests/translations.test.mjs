import test from 'node:test';
import assert from 'node:assert/strict';
import { eventSchema, eventTranslationSchema, communitySchema } from '../src/lib/content-schemas.ts';
import { selectTranslatedEntries } from '../src/lib/translations.ts';
import { resolveEventEntries } from '../src/lib/event-translations.ts';

test('Markdown events inherit English copy, shared facts and body without exposing drafts', () => {
  const en = { id: 'meetup/en', data: eventSchema.parse({ locale: 'en', title: 'Meetup', description: 'English description', tagline: 'English hook', draft: false, date: '2026-12-26', time: '15:00–20:00', venueId: 'main' }), body: 'English programme.' };
  const ru = { id: 'meetup/ru', data: eventTranslationSchema.parse({ locale: 'ru', title: 'Встреча', description: '' }), body: '' };
  const result = resolveEventEntries([en, ru], 'ru', false)[0];
  assert.equal(result.data.title, 'Встреча');
  assert.equal(result.data.description, '');
  assert.equal(result.data.tagline, 'English hook');
  const withTagline = { ...ru, data: eventTranslationSchema.parse({ locale: 'ru', tagline: 'Коротко' }) };
  assert.equal(resolveEventEntries([en, withTagline], 'ru', false)[0].data.tagline, 'Коротко');
  const blankTagline = { ...ru, data: eventTranslationSchema.parse({ locale: 'ru', tagline: ' ' }) };
  assert.equal(resolveEventEntries([en, blankTagline], 'ru', false)[0].data.tagline, '');
  assert.equal(result.data.date, en.data.date);
  assert.equal(result.contentEntry, en);
  assert.equal(resolveEventEntries([en, ru], 'hy', false)[0].data.description, 'English description');
  const translated = { ...ru, body: 'Программа.' };
  assert.equal(resolveEventEntries([en, translated], 'ru', false)[0].contentEntry, translated);
  const draftTranslation = { ...translated, data: { ...translated.data, draft: true } };
  assert.equal(resolveEventEntries([en, draftTranslation], 'ru', false)[0].data.title, 'Meetup');
  assert.equal(resolveEventEntries([en, draftTranslation], 'ru', true)[0].data.title, 'Встреча');
  const draftEnglish = { ...en, data: { ...en.data, draft: true } };
  assert.deepEqual(resolveEventEntries([draftEnglish, ru], 'ru', false), []);
  assert.equal(resolveEventEntries([draftEnglish, ru], 'ru', true).length, 1);
  assert.throws(() => resolveEventEntries([ru], 'ru', false), /needs en.md/);
  assert.throws(() => resolveEventEntries([{ ...ru, id: 'meetup/hy' }, en], 'ru', false), /filename and locale/);
  assert.equal(eventTranslationSchema.safeParse({ locale: 'ru', date: '2026-12-01' }).success, false);
});

test('shared localized labels also fall back to English', () => {
  const { badges } = communitySchema.parse({ badges: [{ href: '#faq', label: { en: 'FAQ', ru: 'Вопросы' } }] });
  assert.deepEqual(badges[0].label, { en: 'FAQ', hy: 'FAQ', ru: 'Вопросы' });
});

test('news selects one translation per post and never leaks draft translations in production', () => {
  const entry = (post, locale, draft = false) => ({ id: `${post}/${locale}`, data: { locale, draft } });
  const english = entry('post', 'en');
  const russian = entry('post', 'ru');
  const draftRussian = entry('other', 'ru', true);
  const otherEnglish = entry('other', 'en');
  const allDraft = entry('preview', 'en', true);
  for (const entries of [[english, russian], [russian, english]]) {
    assert.deepEqual(selectTranslatedEntries(entries, 'ru', false), [russian]);
    assert.deepEqual(selectTranslatedEntries(entries, 'hy', false), [english]);
  }
  assert.deepEqual(selectTranslatedEntries([draftRussian, otherEnglish, allDraft], 'ru', false), [otherEnglish]);
  assert.deepEqual(selectTranslatedEntries([draftRussian, otherEnglish, allDraft], 'ru', true), [draftRussian, allDraft]);
});
