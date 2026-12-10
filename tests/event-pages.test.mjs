import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { readMarkdown } from './helpers/markdown.mjs';
import { eventSchema } from '../src/lib/content-schemas.ts';
import { site, locales, localePath } from '../src/config/site.ts';

test('event detail pages preserve facts, have stable links, localized navigation, and their own metadata', async () => {
  const ids = (await readdir('src/content/events', { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  for (const id of ids) {
    const { data: frontmatter, body } = await readMarkdown(`src/content/events/${id}/en.md`);
    const data = eventSchema.parse(frontmatter);
    for (const locale of locales) {
      const path = `${localePath(locale)}events/${id}/`;
      const file = `dist${path}index.html`;
      if (data.draft) {
        await assert.rejects(readFile(file), { code: 'ENOENT' });
        assert.ok(!sitemap.includes(new URL(path, site.url).href));
        continue;
      }
      let translation;
      if (locale !== 'en') {
        try { translation = await readMarkdown(`src/content/events/${id}/${locale}.md`); }
        catch (error) { if (error.code !== 'ENOENT') throw error; }
        if (translation?.data.draft) translation = undefined;
      }
      const title = translation?.data.title ?? data.title;
      const description = translation?.data.description ?? data.description;
      const visibleBody = translation?.body || body;
      const html = await readFile(file, 'utf8');
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
      assert.ok(html.includes(title.replaceAll('&', '&amp;')));
      assert.ok(html.includes(`rel="canonical" href="${new URL(path, site.url).href}"`));
      assert.equal(sitemap.includes(`<loc>${new URL(path, site.url).href}</loc>`), site.published[locale]);
      for (const other of locales) assert.ok(html.includes(`href="${localePath(other)}events/${id}/"`));
      assert.equal(html.includes('class="event-page-description"'), !!description);
      assert.equal(html.includes('class="event-page-body markdown-body"'), !!visibleBody);
      const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      if (site.published[locale]) {
        assert.ok(schema);
        const event = JSON.parse(schema[1]);
        assert.equal(event.url, new URL(path, site.url).href);
        assert.equal(event.name, title);
        assert.equal(event.description, description || undefined);
        assert.equal(event.eventStatus, `https://schema.org/${data.eventStatus}`);
      }
      const list = await readFile(`dist${localePath(locale)}events/index.html`, 'utf8');
      assert.ok(list.includes(`href="${path}"`));
      const rowStart = list.indexOf(`id="event-${id}"`);
      const row = list.slice(rowStart, list.indexOf('</li>', rowStart));
      assert.equal(row.includes('class="event-list-more"'), !!visibleBody.trim(), 'More appears only when the resolved Markdown body has content');
      assert.ok(!html.includes('id="next-event"'), 'No next-event preview before mobile detail content');
      const links = [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => tag);
      assert.ok(!links.some(tag => tag.includes(`href="${path}"`) && tag.includes('event-more')), 'No duplicate preview for this event');
    }
  }
  for (const locale of locales) {
    const home = await readFile(`dist${localePath(locale)}index.html`, 'utf8');
    const more = home.match(/<a\b[^>]*class="more-link event-more"[^>]*>/)?.[0];
    assert.ok(more?.includes(`href="${localePath(locale)}events/`));
    assert.ok(!more.includes('target='));
    const href = more.match(/href="([^"]+)"/)[1];
    const id = href.split('/').filter(Boolean).at(-1);
    const english = await readMarkdown(`src/content/events/${id}/en.md`);
    let translated;
    if (locale !== 'en') {
      try { translated = await readMarkdown(`src/content/events/${id}/${locale}.md`); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
      if (translated?.data.draft) translated = undefined;
    }
    const tagline = translated?.data.tagline ?? english.data.tagline;
    const preview = tagline?.trim();
    const widget = home.match(/<section class="event-notice"[\s\S]*?<\/section>/)[0];
    if (preview) {
      const escaped = preview.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      assert.ok(widget.includes(`>${escaped}</p>`), 'Built next-event widget displays the tagline');
    } else {
      assert.ok(!widget.includes('<p'), 'Built next-event widget omits copy when the tagline is blank');
    }
    assert.ok(!home.includes('application/ld+json'), 'Event markup belongs to detail pages');
  }
});
