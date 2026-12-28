# Portfolio architecture

The build combines the profile, career, projects, publication manifest and [homepage editorial content](../content/personal-folio.mjs) into static HTML. [The generator](../scripts/generate.mjs) supplies shared metadata, the sitemap and legacy redirects. Vite bundles CSS and browser enhancements. The result runs on Netlify with no backend.

- `/` contains the hero yard, the product scenes, hackathons, career and contact.
- `/work` uses a reusable enterprise case template, followed by independent products, experiments and archived projects.
- `/about` contains the personal story, career details, education, certificate and printable résumé.
- `src/main.js` wires navigation, galleries, dialogs, deep links, demos and the motion control.
- `src/scenes.js` is the single scroll engine. It writes `--p` (0 to 1) on each `[data-scene]`; CSS decides what that means. It also reveals `[data-reveal]` elements once.
- `src/yard.js` draws the 32 containers in WebGL2 without a library. It renders only while visible, and a still image replaces it without WebGL.
- Reviewed local and Netlify deploy-preview builds can include labeled article drafts and fictional sample testimonials. Production builds filter both at generation. Existing factual and asset publication checks run before rendering.

The shell loads `public/boot.js` before CSS. It adds `js` and, unless the visitor prefers reduced motion, `motion` to the root element, so scenes never flash their final state. Without either class every scene rests in its finished layout. The script is external to satisfy the CSP.

Optional GA4 configuration is emitted by `scripts/lib/analytics.mjs` during production generation. `public/analytics.js` initializes one asynchronous Google tag per canonical document, guarded by the configured production origin. Netlify supplies the public measurement ID and the required CSP allowlist; local and preview builds omit the bootstrap. See the README for activation and verification.

The header navigates between the three pages. Work and About add a sticky section bar made of native fragment links. `followFragment` opens the story a deep link points to.
