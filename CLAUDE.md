# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

This is the parent workspace's `mhaitana.dev` project — Matt Haitana's personal portfolio site. The parent `/Users/techtana/Projects/CLAUDE.md` describes the multi-project workspace; this file is project-specific.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS v4 (CSS-first config in `app/globals.css`, PostCSS plugin in `postcss.config.mjs` — no `tailwind.config.ts`)
- shadcn/ui (`components.json`; only `components/ui/button.tsx` is generated so far), `class-variance-authority` + `tailwind-merge` via `lib/utils.ts`'s `cn`
- `lucide-react` for icons, `next-themes` for light/dark. `framer-motion` is installed but unused: motion is CSS only
- Package manager: **npm** (`package-lock.json`)

## Commands

```bash
npm run dev           # next dev
npm run build         # next build
npm run lint          # eslint (flat config, no args — lints whole project)
npm run type-check    # tsc --noEmit
npm test              # unit tests (Node's test runner)
npm run test:e2e      # Playwright + Axe, needs a production server and Google Chrome
npm run sync-github   # node scripts/fetch-github.mjs — regenerates lib/github-data.json
npm run resume:pdf    # regenerates public/resume.pdf from /resume, needs a production server
npm run brand:art     # redraws public/landscape.webp, the homepage illustration
npm run brand:assets  # regenerates the icons and public/og.png, needs a production server
```

`resume:pdf`, `brand:assets` and the browser tests expect `npm run build && npm run start -- --hostname 127.0.0.1 --port 3100` (or `TEST_BASE_URL`).

## GitHub data flow (important)

The Projects page (`/github`) is **not** fetched from GitHub at request time. `npm run sync-github` pulls GitHub REST + GraphQL data into the **committed** `lib/github-data.json`. `.github/workflows/sync-github.yml` runs it weekly and commits the result to `main` (setup in `Deployment.md`). `lib/github.ts` reads that file without caching, because a cached read outlives a deploy and hides new data; `lib/github-snapshot.ts` validates it and provides a stable empty fallback if the file is missing or malformed. The page revalidates its freshness label every six hours and marks snapshots older than 30 days as stale. Revalidation does not synchronise new GitHub data. Failed or rate-limited syncs leave the previous snapshot untouched.

- Without `GITHUB_TOKEN`: public repos/events/languages only, no contribution graph.
- With `GITHUB_TOKEN` (scopes `repo`, `read:user`): private work, including in organisations, counts towards languages, the contribution calendar and `privateActivity` (events per day and type, nothing else). `repos` lists only public repositories under `mhaitana`. **Private repo names are never written to the JSON or shown on the site** — preserve this when editing the script. The workflow's logs are public, so never print them either.
- The data changes weekly, so tests must not expect particular saved repositories, dates or totals.
- `GITHUB_USERNAME` (default `mhaitana`) overrides the target account.
- The script loads `.env` via `process.loadEnvFile`; copy `.env.example` → `.env` for local tokens (`.env` is gitignored, `.env.example` is committed).
- Technology detection runs against public repository manifests (including forks); language aggregates and contribution totals may include private work. The script owns technology categorisation.
- `lib/github-worklog.ts` holds the curated public-project order, descriptions grounded in repository metadata, activity grouping and monthly contribution summaries. Graph cells are decorative; the monthly table provides accessible data without hundreds of keyboard stops.

When editing GitHub logic, keep `lib/github-types.ts` as the single source of truth for shapes — `lib/github.ts` re-exports from it.

## Content sources (where to edit what)

Most page content is data-driven, not hardcoded in JSX:

- **Profile / experience / skills / case studies** → `lib/data.ts` (`profile`, `experiences`, `skillCategories`, `selectedImpact`). Consumed by `/`, `/about`, `/contact` and `/resume`. Roles run newest start date first. After changing them, run `npm run resume:pdf` and commit the PDF.
- **Projects page** → `lib/github-data.json` (generated, see above) + `lib/github.ts` / `lib/github-types.ts`.
- **Contact links** → addresses in `profile`; `app/contact/page.tsx` and `components/footer.tsx` choose which to show.
- **SEO metadata / OpenGraph / JSON-LD** → `lib/metadata.ts` (each page calls `pageMetadata`), `app/layout.tsx` (homepage and defaults), `components/structured-data.tsx`.
- **Brand** → `design-system/matt-haitana-portfolio/MASTER.md` (the rules), `app/globals.css` (tokens and shared classes), `lib/brand.ts` (the M mark; `app/icon.svg` holds a copy, so change both and run `npm run brand:assets`). The look matches haitechlabs.com, with green in place of its blue.

## Architecture notes

- **CSS layers**: keep custom CSS in `app/globals.css` inside `@layer base` or `@layer components`. Unlayered rules beat every Tailwind utility. When using `buttonVariants()` directly, wrap it in `cn()` or the outline button loses its border.
- **Layout & theming**: `app/layout.tsx` mounts `Providers` (`next-themes`, `attribute="class"`, system default), `Navbar`, `Footer`, `SkipNav`, and Vercel `Analytics`. The font (`DM_Sans`) comes from `next/font/google` and is exposed as a CSS variable. `suppressHydrationWarning` is intentional on `<html>`/`<body>` because `next-themes` toggles the class before hydration.
- **Routing**: App Router pages under `app/<route>/page.tsx`. Existing routes: `/`, `/about`, `/github` (called Projects on the site), `/contact`, `/resume`. `next.config.ts` redirects the removed `/labs` page to `/github`. `app/not-found.tsx`, `app/sitemap.ts`, `app/robots.ts` are generated.
- **Path alias**: `@/*` → project root (so `@/components/...`, `@/lib/...`).
- **Images**: `next.config.ts` allows `next/image` remote patterns only for `avatars.githubusercontent.com`. Add other hosts there if needed.
- **Print styles**: `/resume` uses a `no-print` class and `PrintButton` for print-to-PDF — preserve those classes when editing the resume page.

## Hardcoded domain

`https://mhaitana.dev` is referenced directly in `app/layout.tsx` (`metadataBase`), `app/sitemap.ts`, `app/robots.ts`, `components/structured-data.tsx` and `profile.website` in `lib/data.ts`. If deploying under a different domain, update all five (`Deployment.md` calls this out).

## Deployment

Vercel is the target (see `Deployment.md`). The site is effectively static — `output: "export"` works if a fully static build is needed, but is **not** currently set in `next.config.ts`.
