# Portfolio verification

Run `npm run verify` and `npm run test:e2e` with Node.js 24. The first runs content and publication checks, TypeScript and the production build. The browser suite covers:

- `portfolio.spec.js`: navigation, mobile menu, section bars, redirects, deep links, galleries, nine viewport sizes, demos at 320px, print, no-JavaScript use, local images and console errors.
- `motion.spec.js`: the hero fields, the product bench, reveals, pause, reduced motion and the still image used without WebGL.
- `appearance.spec.js`: Axe rules on every page at phone and desktop widths, in both themes, in every bench panel, in open stories and in the certificate viewer.
- `projects.spec.js`: every live site, download and prototype label.
- `analytics.spec.js`: the Google tag under the deployed security policy.

Run `node scripts/capture-redesign.mjs` against the built preview for full-page screenshots.
