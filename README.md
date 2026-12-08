# Yerevan FGC

Community website at [yerevanfgc.org](https://yerevanfgc.org), built with Astro. Content is stored in this repository; you can edit it directly on GitHub without installing anything.

[Events](#events) · [News](#news) · [About us / FAQ](#about-us--faq) · [Other content](#other-content) · [Development](#development) · [Deployment](#deployment)

## Events

### Add or edit an event on GitHub

1. Open [src/content/events](src/content/events). To edit an event, open its folder and `en.md`, then click the pencil icon.
2. For a new event, choose **Add file → Create new file**. Enter a filename such as `2027-01-09-event-name/en.md` and paste the template below. Use lowercase words separated by hyphens for the folder name.
3. Fill in the details. Keep `draft: true` while preparing the event.
4. Click **Commit changes**, write a short message, and choose a new branch to open a pull request (a proposal for review). Further edits should use that same branch.
5. When ready, change `draft` to `false`. After the pull request checks pass, merge it into `main`, or ask a maintainer to merge it. Follow the deployment in the repository's **Actions** tab.

**Changes merged or committed directly to `main` deploy automatically after checks pass.** A `draft: true` event stays off the public site. If you have permission to commit straight to `main`, you can do that instead of opening a pull request.

GitHub's **Preview** displays Markdown, not the finished site. Drafts can be viewed with the [local development server](#development); pull requests run checks but do not deploy a preview. [GitHub editor help](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files).

### Event template

Save as `src/content/events/2027-01-09-event-name/en.md`:

```md
---
locale: en
title: "Lorem ipsum"
date: "2027-01-09"
time: "15:00 – 20:00"
venueId: main
draft: true
tagline: "Lorem ipsum."
description: "Lorem ipsum dolor sit amet."
---

## Lorem ipsum

Lorem ipsum dolor sit amet.

- Lorem ipsum
- Dolor sit amet
```

The settings between the two `---` lines are called **frontmatter**. Everything below the second `---` is the full event page. Keep dates quoted and write times in 24-hour format; the end must be later than the start on the same day. Times use Yerevan's timezone.

- **`title`:** event name. **`date` / `time`:** shared by every language. Keep `venueId: main` for the configured venue.
- **`tagline`:** optional short text for the next-event sidebar only. If absent or blank, the widget uses `description`.
- **`description`:** optional short preview for the event list, page introduction and search/social metadata.
- **Body:** optional longer information, programme or rules. Use blank lines for paragraphs, `##` for headings, `-` for lists and `[label](https://example.com)` for links. The template supplies the page title, so do not repeat it in the body.

An event can have just its basic facts: remove `tagline`, `description` and the body if unnecessary. An unscheduled draft can use `date: null` and `time: null`; both must be filled before publication.

The folder determines the page URL, for example `/events/2027-01-09-event-name/`. **Keep the folder name when changing an existing event's date or title**, so shared links keep working. The nearest upcoming or ongoing published event is featured automatically; if none remain, the latest past event stays featured. The event list adds **More** when the event has a Markdown body.

### Posters, status and translations

- **Poster:** on your content branch, open [public/events](public/events) and choose **Add file → Upload files**. Commit the image there, then add the fields below to the event. Use its actual pixel dimensions; the title supplies its alt text.

  ```yaml
  poster: "/events/event-poster.webp"
  posterSize: { width: 400, height: 560 }
  ```

- **Status:** optionally set `eventStatus` to `EventCancelled`, `EventPostponed` or `EventRescheduled`. If omitted, it is `EventScheduled`. `announcementUrl` can link to an external announcement.
- **Translations:** English is sufficient. Add `ru.md` or `hy.md` in the same folder with the matching `locale`, translated `title`, optional `tagline` / `description`, and Markdown body. Do not copy date, time, venue or poster settings: those come from `en.md`. Missing text fields and an empty translated body fall back to English. An explicit empty description hides it; an empty tagline makes the widget use the description. A translation may use `draft: true` while being prepared; production then falls back to English. A draft English event remains unpublished in every language.

### Using local Git instead

With a local checkout, use the same files and template:

```sh
git switch main
git pull
git switch -c content/new-event
# Add or edit the event and any images, then run the development checks below.
git add src/content/events/2027-01-09-event-name/
# If you added a poster, stage that specific file too.
git commit -m "Add new event"
git push -u origin content/new-event
```

Open a pull request on GitHub and merge after checks pass. Use a fresh branch name for each change.

## News

Use the **same GitHub or local Git workflow** as events, but create `src/content/news/post-name/en.md`:

```md
---
locale: en
title: "Lorem ipsum"
date: "2027-01-10"
draft: true
description: "Lorem ipsum dolor sit amet."
---

Lorem ipsum dolor sit amet.
```

- `description` is optional preview text and page metadata. The body is the full post; use `##` for its subheadings. Without a description, the preview still shows the title, date, optional image and **More**.
- Set `draft: false` to publish. The homepage shows the latest three posts; `/news/` lists all posts newest first. Individual pages use `/news/post-name/`. Keep the folder name stable.
- English alone is enough. Optional `ru.md` / `hy.md` files replace the **whole post**, including frontmatter and images, so copy its date and media settings as needed. Unlike events, news translations do not inherit individual fields. Missing or draft translations fall back to published English. Each language file has its own `draft` flag.
- For an optional image, upload it under `public/` and add the following frontmatter. Use actual dimensions; `thumbnail` sits beside the text, while `wide` spans the reading column. Add `pixelated: true` inside `image` only for pixel art.

  ```yaml
  image:
    src: "/news/example.webp"
    width: 960
    height: 480
    placement: wide
  imageAlt: "Lorem ipsum."
  imageCaption: "Lorem ipsum dolor sit amet."
  ```

## About us / FAQ

- **About us:** edit [src/content/about/en.md](src/content/about/en.md), `ru.md` or `hy.md`. Keep the `locale` setting; edit the Markdown below the second `---`. The page already supplies the title.
- **FAQ:** edit the `faq` array in [src/content/pages/en.json](src/content/pages/en.json), `ru.json` or `hy.json`. Change `question` / `answer`; preserve IDs, order and JSON punctuation. These files also hold homepage titles and search descriptions.
- These sections need separate files for each language; they do not use the event/news English fallback. Save and publish using the same commit workflow above.

## Other content

Copy an existing entry to add:

- **Games:** [src/content/games](src/content/games) — names, logos, order, links and vertical offsets.
- **Stages:** [src/content/backgrounds](src/content/backgrounds) — names and images under `public/backgrounds/`.
- **Weekly GIFs:** [src/content/gifs](src/content/gifs) — filename, alt text and source; assets under `public/gif/`.
- **Footer badges:** [src/content/community/home.json](src/content/community/home.json) — labels and links.
- **Venue, maps and socials:** [src/config/site.ts](src/config/site.ts).

## Development

Use **Node 24**, as specified in [.nvmrc](.nvmrc) and used by CI. From the repository root:

```sh
nvm use # If you use nvm.
npm ci
npm run dev -- --background
```

The server normally uses `http://localhost:4321`; check its output for the actual port. Development includes draft content and routes. Manage the background server with:

```sh
npm run astro -- dev status
npm run astro -- dev logs
npm run astro -- dev stop
```

Before merging code or locally edited content:

```sh
npm run check
npm run build
npm test
```

Tests inspect `dist/`, so build before testing. `npm run preview` serves the production build and excludes drafts. If a newly added frontmatter field is missing in development, restart the server to reload the content schema.

### Code and appearance

- [src/content.config.ts](src/content.config.ts) and [src/lib/content-schemas.ts](src/lib/content-schemas.ts) validate frontmatter/JSON. Event and news resolution lives in `src/lib/event-content.ts`, `event-translations.ts` and `news-content.ts`.
- [src/components/CommunityPage.astro](src/components/CommunityPage.astro) supplies the shared three-column layout. Detail pages put their content before sidebar extras on mobile. [src/layouts/Layout.astro](src/layouts/Layout.astro) supplies metadata, language links and Astro ClientRouter; the stage background persists across internal navigation. Initialize page controls through `onPageLoad` in `src/lib/page-lifecycle.ts`, returning cleanup for long-lived listeners/observers.
- [src/styles/global.css](src/styles/global.css) controls layout, typography, grids, bevels and raised buttons. [src/config/palettes.ts](src/config/palettes.ts) defines Dream Match and Satsui no Hado. Palette and stage choices persist independently in local storage; their defaults are configured in `palettes.ts` and `site.ts` (currently Dream Match and Garou).
- [src/i18n/ui.ts](src/i18n/ui.ts) contains translated interface labels. Language codes are `en`, `hy` and `ru`. Functional labels require all three translations.
- Images under `public/` are served directly. Game PNGs use 228×124 canvases and per-entry optical offsets. The masthead is a PNG rendered from Bungee Spice; its license is in `public/ui/`. Runtime fonts are self-hosted Golos Text and Noto Sans Armenian, with licenses under `public/fonts/`.
- Use `Link.astro` for links: external HTTP/HTTPS links open in a new tab with `noopener noreferrer`; internal links stay in the same tab. `src/markdown/rehype-editorial.ts` applies the same policy to Markdown and renders news media.
- The GIF picker in `src/lib/gifs.ts` advances every Monday in `site.timezone`, on page load. A deterministic shuffled order shows each GIF once before repeating. Changing the catalogue or `rotationSeed` changes the schedule; no storage or scheduled build is needed.

### Public configuration and SEO

[Site settings](src/config/site.ts) hold the canonical domain, timezone, venue, socials, logo, analytics and locale publication flags. All settings are public; do not store secrets there.

`site.published` controls locale indexing, sitemap inclusion and SEO alternates, not access. A locale marked `false` is still publicly readable. Entry-level `draft` flags control whether event/news pages are generated in production. Event structured data belongs to dedicated event pages; prices and performers are not inferred.

Analytics requires `analytics.enabled: true` and a `G-…` measurement ID. It loads only on published, indexable pages in production builds, never in the dev server.

## Deployment

[.github/workflows/astro.yml](.github/workflows/astro.yml) installs locked dependencies, checks types, builds and tests:

- Pull requests to `main` run validation only.
- Pushes to `main` and manual workflow runs deploy `dist/` to GitHub Pages after validation passes. Check the **Actions** tab for success or a failing step.
- Repository **Settings → Pages** uses **GitHub Actions** as the source and `yerevanfgc.org` as the custom domain. DNS must point to GitHub Pages. The build takes its canonical URL from `site.url` and expects hosting at the domain root; a `github.io/repository/` subpath needs asset/locale-link changes.
- Dates, the featured event and calendar grouping are resolved at build time. Rebuild to reflect the passage of time; the weekly GIF rotation runs in the browser independently.
