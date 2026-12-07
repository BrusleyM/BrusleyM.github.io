# brusleym.github.io

Brusley's portfolio: a Next.js App Router site, statically exported and served by GitHub Pages at https://brusleym.github.io/.

## Run it

Needs Node 22.18 or later.

```bash
npm ci
```

```bash
npm run dev
```

```bash
npm run lint
```

```bash
npm test
```

```bash
npm run build
```

The static site is written to `out/`.

## Change the content

| What | Where |
| --- | --- |
| Name, links, email, form endpoint, CV, portrait | `src/data/site.ts` |
| Expertise, client work, projects | `src/data/content.ts` |
| Case studies | `src/data/caseStudies.ts` (only `status: "published"` entries are built) |
| Hero frames | `public/hero/`, see `docs/hero-frames.md` |
| Styles | `src/app/globals.css` |

The contact form and the email and LinkedIn links stay hidden while their values in `site.ts` are empty. The form posts to a Netlify Function; see `docs/contact-setup.md`.

## Deploy

A push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes `out/` to GitHub Pages.

## Rules

- Publish only claims that have been verified (see `docs/case-study-verification.md`).
- Confidential client work is shown anonymised; keep every identifying detail out of this repository.
- Open work is tracked in `GAPS.md`.
