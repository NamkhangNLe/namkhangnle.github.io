# AGENTS.md — namkhangnle.com

Static Astro 5 personal site. This repo deploys to production;
treat every merge to `main` as a publish.

## Build and test

```sh
npm ci
npm run dev        # local dev
npm run check      # astro check
npm run build
npm run verify     # scripts/verify.mjs
```

All three verify steps pass before a PR is ready. Check rendered
pages at desktop width and 390px; a green build is not a visual pass.

## Content rules

- New notes: `src/content/notes/` Markdown with `title`, `date`,
  `description`, `draft` frontmatter. Older writing:
  `src/content/archive/`.
- Never change the 4.0 GPA, job title, or dates without owner
  confirmation. Resume stays phone-redacted.
- Nothing about internal Meta work. Public concepts only.
- Do not link legacy handles the owner has retired from public use.

## Do not touch

- `/postcard/` and `/bobalabs/` are separate GitHub Pages project
  sites. Never create those paths, or any shared/guide site as a
  subfolder, in this repo; shared sites get their own repos.
- `public/` assets referenced by live URLs, `astro.config.mjs`
  site/sitemap settings, and `scripts/verify.mjs` checks — weakening
  a check to pass a build is a bug.
- Canonical URLs and redirects: query-param SPA routes canonicalize
  to the homepage and drop out of the index. Verify canonical +
  robots sitemap pointer after any domain/route change.

## Privacy

- No phone number, home address, seat/reservation codes, or
  whereabouts in pages, commits, or PR descriptions.
- Deleting/archiving/privatizing content needs an owner-approved
  ledger first (restore copy + emailed copy), then the change.

## Deploy gates

- PR first, always. No direct pushes to `main`, no merge without
  the owner's exact yes per change.
- After any approved deploy, verify the live URL serves the change;
  a push is not a deploy.
