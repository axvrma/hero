# Portfolio architecture

The build combines the profile, career, projects, publication manifest and [homepage editorial content](../content/personal-folio.mjs) into static HTML. [The generator](../scripts/generate.mjs) supplies shared metadata, the sitemap and legacy redirects. Vite bundles CSS and browser enhancements. The result runs on Netlify with no backend.

- `/` contains the hero, selected cases, the product bench, hackathons, career and contact.
- `/work` uses a reusable enterprise case template, followed by independent products, experiments and archived projects.
- `/about` contains the personal story, career details, education, certificate and printable résumé.
- `src/main.js` wires navigation, the theme, the hero fields, the bench, galleries, dialogs, deep links, demos and the motion control. It reveals `[data-reveal]` elements once.
- `src/pieces.js` draws the hero in WebGL2 without a library. Each object is a short list of plotted parts (turned shapes, blocks and cutouts) that returns dots with normals; one set of dots moves between them. A still image replaces it without WebGL.
- `src/plots.js` draws the dotted surfaces on 2D canvases. Add a kind there and use it with `plot("kind")`.
- Reviewed local and Netlify deploy-preview builds can include labeled article drafts and fictional sample testimonials. Production builds filter both at generation. Existing factual and asset publication checks run before rendering.

The shell loads `public/boot.js` before CSS. It adds `js`, the saved or system theme, and, unless the visitor prefers reduced motion, `motion`, so neither theme nor entrances flash the wrong state. Without it the light theme and the finished layout are shown. The script is external to satisfy the CSP.

Optional GA4 configuration is emitted by `scripts/lib/analytics.mjs` during production generation. `public/analytics.js` initializes one asynchronous Google tag per canonical document, guarded by the configured production origin. Netlify supplies the public measurement ID and the required CSP allowlist; local and preview builds omit the bootstrap. See the README for activation and verification.

The header navigates between the three pages. Work and About add a sticky section bar made of native fragment links. `followFragment` opens the story a deep link points to.
