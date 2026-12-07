# Security of the published site

## In place

- A Content Security Policy is written into every exported page by `scripts/applySecurityPolicy.ts`, the last step of `npm run build`. Inline scripts and styles are allowed only by their exact hash, so the build fails rather than publish a page without a policy.
- External hosts the pages may use are listed in `src/data/externalSources.ts`: the GoatCounter analytics script and endpoint, and the contact form endpoint once `formEndpoint` is set. Anything else is blocked.
- `strict-origin-when-cross-origin` referrer policy.
- CI fails on high or critical advisories in production dependencies. Dependabot proposes npm and GitHub Actions updates weekly, and actions are pinned to commit SHAs.

`next dev` does not apply the policy. Check changes that load something new with `npm run build` and a static server, with the browser console open.

## What GitHub Pages cannot do

Pages does not let a site set HTTP response headers, and a `<meta>` policy cannot replace them all:

- `frame-ancestors` and `X-Frame-Options` are ignored in a `<meta>` tag, so other sites can put these pages in a frame.
- `Strict-Transport-Security` cannot be set or tuned. Turn on **Enforce HTTPS** under Settings > Pages.
- `X-Content-Type-Options`, `Permissions-Policy`, cross-origin isolation headers and CSP violation reporting are not available.

A host or proxy that can send headers would be needed to close these.
