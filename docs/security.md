# Security of the published site

## In place

- A Content Security Policy is written into every exported page by `scripts/applySecurityPolicy.ts`, the last step of `npm run build`. Inline scripts and styles are allowed only by their exact hash. Files copied as they are from `public/`, such as the Google verification file, are left untouched. Every page carries the same policy, because moving between pages in the browser keeps the first one. The build fails if a page has no charset tag to place the policy after.
- External hosts the pages may use are listed in `src/data/externalSources.ts`: the GoatCounter analytics script and endpoint, and the contact form endpoint once `formEndpoint` is set. Anything else is blocked.
- `strict-origin-when-cross-origin` referrer policy.
- CI and the deploy fail on high or critical advisories in production dependencies. Dependabot proposes npm and GitHub Actions updates weekly, and the actions the workflows name are pinned to commit SHAs. `upload-pages-artifact` itself still calls `upload-artifact` by tag.

`next dev` does not apply the policy. Check changes that load something new with `npm run build` and a static server, with the browser console open.

## Limits of the policy

- `'self'` is the whole `brusleym.github.io` origin: any other repository of the same account with Pages turned on would count as trusted.
- Browsers without `'unsafe-hashes'` support ignore the few style attributes, which changes small visual details only.

## What GitHub Pages cannot do

Pages does not let a site set HTTP response headers, and a `<meta>` policy cannot replace them all:

- `frame-ancestors` and `X-Frame-Options` are ignored in a `<meta>` tag, so other sites can put these pages in a frame.
- `Strict-Transport-Security` cannot be set or tuned. Turn on **Enforce HTTPS** under Settings > Pages.
- `X-Content-Type-Options`, `Permissions-Policy`, cross-origin isolation headers and CSP violation reporting are not available.

A host or proxy that can send headers would be needed to close these.
