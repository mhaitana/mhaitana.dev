# Deployment Guide

## Vercel (recommended)

1. Push the repository to GitHub.
2. Import the project in the [Vercel dashboard](https://vercel.com/new).
3. Keep the default framework preset (`Next.js`).
4. Add environment variables if needed (see below).
5. Deploy.

Vercel will automatically build and deploy each push to the default branch.

## Environment variables

### GitHub Personal Access Token (optional)

To include private contributions in the language breakdown and contribution graph, the sync script needs a token. The build doesn't: it only reads the saved `lib/github-data.json`. Save the token as a repository secret for the weekly sync (see below), or in `.env` to run the sync yourself.

Token requirements:
- Create a classic token at https://github.com/settings/tokens
- Scope: `repo` (to read your private repos and your organisations' repos) and `read:user`
- An organisation that restricts classic tokens, or uses single sign-on, has to allow the token. Otherwise its repos are left out.
- Do **not** commit the token.

### Why a token is optional

Without a token the dashboard still works perfectly. It shows:
- Public repositories
- Public events
- Language stats from public repos only
- No contribution graph

With a token it additionally shows:
- Language stats across all your repos and your organisations' repos (public + private)
- Private activity as daily counts, such as "12 code pushes"
- A full contribution graph for the last year (public + private, if enabled in your GitHub profile)

Private repository names are never written to `lib/github-data.json` or shown on the site.

## Refreshing GitHub data

### Weekly sync

`.github/workflows/sync-github.yml` runs early every Monday, Melbourne time. It syncs, checks the new data with `npm test`, then commits `lib/github-data.json` to `main`, which redeploys the site. If any step fails, the site keeps the data it has.

To set it up:

1. Create a classic token with the scopes above.
2. In the repository on GitHub, go to **Settings > Secrets and variables > Actions** and add it as a repository secret named `SYNC_GITHUB_TOKEN`.
3. Go to **Actions > Sync GitHub data > Run workflow** to try it. GitHub only offers this, and only runs the schedule, once the workflow is on `main`.

When the token expires the sync starts failing. Create a new one and update the secret.

This repository is public, so anyone can read the workflow's logs. The script must never print a private repository name, including in errors. The log line "Organisations included" shows whether every organisation was read.

### By hand

```bash
# Public only
node scripts/fetch-github.mjs

# Include private contributions
GITHUB_TOKEN=ghp_xxx node scripts/fetch-github.mjs
```

Then commit the updated `lib/github-data.json` and deploy.

## Custom domain

Update `metadataBase` in `app/layout.tsx` and the hardcoded `https://mhaitana.dev` references in:

- `app/layout.tsx`
- `app/sitemap.ts`
- `app/robots.ts`
- `components/structured-data.tsx`
- `lib/data.ts` (`profile.website`)

## Pre-deployment checklist

- [ ] Run `npm run resume:pdf` if `lib/data.ts` changed, and check the PDF.
- [ ] Check the last weekly GitHub sync passed.
- [ ] Verify Lighthouse scores.
- [ ] Verify heading hierarchy and semantic HTML.
- [ ] Add Google site verification token if using Search Console.

## Static export (optional)

To export a fully static site, add the following to `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
```

Then run `npm run build`. The static files will be in the `out` directory.

Static exports ignore `redirects`, so set up the `/labs` to `/github` redirect with your host instead.

> Note: `output: "export"` disables API routes and some dynamic features. Since all of the pages (About, GitHub, Contact, Resume) are client-side or statically rendered, static export works perfectly.
