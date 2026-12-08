import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { readMarkdown } from './helpers/markdown.mjs';
import { selectTranslatedEntries, translationGroup } from '../src/lib/translations.ts';
import { locales, localePath, site } from '../src/config/site.ts';

async function entries() {
  const files = (await readdir('src/content/news', { recursive: true })).filter(file => file.endsWith('.md'));
  return Promise.all(files.map(async file => ({ id: file.slice(0, -3).replaceAll('\\', '/'), ...await readMarkdown(`src/content/news/${file}`) })));
}

test('news archives and detail routes respect translations, publication, sitemap and same-tab navigation', async () => {
  const all = await entries();
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  for (const locale of locales) {
    const prefix = `${localePath(locale)}news/`;
    const visible = selectTranslatedEntries(all, locale, false).sort((a,b) => b.data.date.localeCompare(a.data.date));
    const archive = await readFile(`dist${prefix}index.html`, 'utf8');
    assert.equal((archive.match(/<h1\b/g) ?? []).length, 1);
    assert.ok(archive.includes(`rel="canonical" href="${new URL(prefix, site.url).href}"`));
    assert.equal(sitemap.includes(`<loc>${new URL(prefix, site.url).href}</loc>`), site.published[locale]);
    for (const other of locales) assert.ok(archive.includes(`href="${localePath(other)}news/"`));
    for (const entry of all.filter(e => e.data.locale === 'en')) {
      const slug = translationGroup(entry.id);
      const selected = visible.find(e => translationGroup(e.id) === slug);
      const path = `${prefix}${slug}/`;
      if (!selected) {
        await assert.rejects(readFile(`dist${path}index.html`), { code: 'ENOENT' });
        assert.ok(!sitemap.includes(new URL(path, site.url).href));
        assert.ok(!archive.includes(`id="news-${slug}"`));
        continue;
      }
      const html = await readFile(`dist${path}index.html`, 'utf8');
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
      assert.ok(html.includes(`rel="canonical" href="${new URL(path, site.url).href}"`));
      assert.ok(html.includes(`class="news-page-body markdown-body`));
      assert.ok(html.includes(`lang="${selected.data.locale}"`));
      assert.ok(!html.includes('id="next-event"'), 'Detail content precedes sidebar fluff on mobile');
      assert.equal(sitemap.includes(`<loc>${new URL(path, site.url).href}</loc>`), site.published[locale]);
      for (const other of locales) assert.ok(html.includes(`href="${localePath(other)}news/${slug}/"`));
      const anchors = [...archive.matchAll(/<a\b[^>]*>/g)].map(([tag]) => tag).filter(tag => tag.includes(`href="${path}"`));
      assert.ok(anchors.length >= 2, 'Title and More both open the post');
      anchors.forEach(tag => assert.ok(!tag.includes('target=')));
    }
  }
});
