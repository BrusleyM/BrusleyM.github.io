# Open gaps

- Launch checklist not met: no privacy or terms page, no custom 404 page, no analytics, no spam protection on the contact form (matters once `formEndpoint` is set). Confirm Settings > Pages enforces HTTPS.
- Security settings only the owner can change: turn on Settings > Code security > private vulnerability reporting (SECURITY.md relies on it), Dependabot alerts, and Settings > Pages > Enforce HTTPS. What Pages cannot do is in `docs/security.md`.
- Once the analytics branch is merged, `src/data/externalSources.ts` should take the analytics origin from `site.analyticsEndpoint` instead of repeating it.
- The browser tab icon (`src/app/icon.png`) is not the site's B mark; confirm it is the one you want.
- Contact form without a `formEndpoint` only opens a mail draft, yet then says a reply is coming.
- Pages cannot publish from a private repo on a free plan: make BrusleyM/BrusleyM.github.io public or confirm a paid plan, then set Settings > Pages > Source to GitHub Actions.
- site.ts: email and formEndpoint are empty, so the email link and the contact form are hidden until filled. With only an email the form opens a mailto draft; with a form service endpoint it posts there.
- Hero image is the Figma Make placeholder. Replace with the Blender CYAN CORE render; add the image-sequence player after that.
- Card covers are illustrations; real screenshots or clips are still wanted for DAK, SasimIT, African Technopreneurs (Actom 360 walkthrough), NEOXR, Ping-Pong VR and Framework.
- Only the NEOXR cover is keyed to blend on both the card and the darker case study hero. Rebake the Ping-Pong VR and Framework covers the same way before publishing their case studies, or a mottled haze shows around them.
- NEOXR is the only published case study and carries no role, timeline or results because none were verified. Ping-Pong VR and Framework are drafts (`status: "draft"` in `src/data/caseStudies.ts`); confirm the claims in `docs/case-study-verification.md`, add role, timeline and screenshots, then set `status: "published"`.
- One client project is confidential and unreleased: show it only as the anonymised "confidential XR project" and keep every identifying detail out of this repository.
- Removed from the Figma design as unverifiable: "Available for select projects", years/systems stats, LA coordinates, fake NEOXR results.
- About photo and bio text need the owner's own words.
- Hero sequence: the render size is chosen once at load, so a later device pixel ratio or breakpoint change keeps the old size (accepted limitation). Idle frames are sized for idle plus grid on every device even if nobody ever drags or hovers; raise `maxDecodedBytes` in `heroConfig.ts` if frames look soft.
- Hero sequence: capability checks (reduced motion, data saver, low memory) run at load; only a switch to reduced motion stops playback at runtime, other changes need a reload (accepted limitation).
- Hero frames: the Veo clip gives a one-direction yaw sweep of unknown angle; if exact degrees matter, render the real model instead. See `docs/hero-frames.md`.
- Hero explosion: the explosion clip has no front joint, so the handoff from the spin to it is only softened by a short blend; its top cap is also clipped by the footage. A new render of the same model from the spin pose, with headroom, would fix both.
