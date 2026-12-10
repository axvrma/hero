# Portfolio architecture

The build combines the profile, career, projects, publication manifest and [homepage editorial content](../content/personal-folio.mjs) into static HTML. [The generator](../scripts/generate.mjs) supplies shared metadata, the sitemap and legacy redirects. Vite bundles CSS and browser enhancements. The result runs on Netlify with no backend.

- `/` contains the homepage and its Work, About and FAQ section anchors.
- `/work` uses a reusable enterprise case template, followed by independent products, experiments and archived projects.
- `/about` contains the personal story, career details, education, certificate and printable résumé.
- `src/main.js` adds brief section reveals, mobile navigation, dialogs, user-controlled recognition scrolling, demo mounting and the motion control. Core links, summaries and disclosures are in the generated HTML.
- Reviewed local and Netlify deploy-preview builds can include labeled article drafts and fictional sample testimonials. Production builds filter both at generation. Existing factual and asset publication checks run before rendering.

The shared shell loads `public/theme.js` before CSS to resolve appearance without an initial opposite-theme paint. The theme script is external to satisfy the current CSP; it needs no backend or third-party resource. Appearance is shared across all routes, with native media-query fallbacks for no-script visitors.

Optional GA4 configuration is emitted by `scripts/lib/analytics.mjs` during production generation. `public/analytics.js` initializes one asynchronous Google tag per canonical document, guarded by the configured production origin. Netlify supplies the public measurement ID and the required CSP allowlist; local and preview builds omit the bootstrap. See the README for activation and verification.

The shared header navigates between the three canonical pages. The separate right-side rail is generated for each page's section IDs; browser enhancements track the active section and manage focus, while native fragment links work without scripts.
