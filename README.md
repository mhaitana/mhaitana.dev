# Matt Haitana — Portfolio

A personal portfolio website for Matt Haitana, a senior software engineer based in Melbourne, Australia.

## Tech stack

- **Next.js 15** with App Router
- **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui** (base-nova style)
- **Lucide Icons**
- **next-themes** for light/dark mode

## Features

- Responsive, accessible design with WCAG AA target
- Persistent light, dark and system theme selection
- Static site generation for performance
- SEO metadata, OpenGraph, Twitter cards, JSON-LD structured data
- Sitemap and robots.txt generation
- Five pages: Home, About, Projects, Résumé and Contact
- Career timeline on the homepage, with full role details on the About page
- Homepage production case studies sourced from career achievements
- Projects page with curated tools, saved GitHub activity and accessible contribution summaries
- Email links and accessible clipboard copying on the Contact page
- Web and printable résumé from shared structured career data

## Getting started

```bash
npm install
npm run dev
```

## GitHub dashboard refresh

A GitHub Action refreshes this data every week and commits it to `main`. It needs a repository secret, `SYNC_GITHUB_TOKEN`: see [Deployment.md](Deployment.md#weekly-sync). To refresh it by hand:

```bash
# Public data only
node scripts/fetch-github.mjs

# Include private contributions (languages + contribution graph)
GITHUB_TOKEN=ghp_xxx node scripts/fetch-github.mjs
```

This updates `lib/github-data.json`. With a token, it covers private work in your own account and your organisations as counts only. Private repository names are never written to the file or shown on the site. To see private activity in the contribution graph, also enable **"Include private contributions on my profile"** in your GitHub profile settings.

Copy `.env.example` to `.env` if you want to store the token locally during development.


## Build

```bash
npm run build
```

## Lint

```bash
npm run lint
```

## Deployment

See [Deployment.md](./Deployment.md).

## Structure

- `app/` — Next.js App Router pages
- `components/` — Reusable UI components and sections
- `lib/` — Data, utilities, and helper functions
- `public/` — Static assets
- `design-system/` — Colours, type, layout and writing rules

## Author

Matt Haitana — [GitHub](https://github.com/mhaitana) · [LinkedIn](https://www.linkedin.com/in/mhaitana)

## Verify changes

Node 24 is used for the built-in TypeScript unit tests. Browser tests use the locally installed Google Chrome.

```bash
npm run lint
npm run type-check
npm test
npm run build
npm run start -- --hostname 127.0.0.1 --port 3100
# In another terminal, against the production server:
npm run test:e2e
npm run resume:pdf
```

`TEST_BASE_URL` overrides the test/PDF server address. The browser suite covers all five routes at eight widths, both themes, keyboard controls, no JavaScript, reduced motion, text-spacing reflow, internal links, automated accessibility checks and print. Reports and captures are generated in `artifacts/` (gitignored).

After updating `lib/data.ts`, regenerate `public/resume.pdf` with `npm run resume:pdf` and include it with the source changes. The generator prints `/resume`, so there is no separate PDF content to maintain. Review the generated pages before publishing.

After changing the M mark, the homepage name or the illustration, run `npm run brand:assets` against the same server. It regenerates the favicon, app icons and `public/og.png`, the image shown when a link to the site is shared.

The Projects page reads the committed GitHub snapshot only. The weekly sync or `npm run sync-github` refreshes it. If the page says newer work won't show yet, the snapshot is over 30 days old, so check the weekly sync.
