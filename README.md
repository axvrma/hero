# AXVRMA portfolio

Abhishek Verma’s portfolio is a statically generated Vite site. The homepage introduces his work, engineering capabilities, recognition and background. The two secondary templates cover detailed work and his personal story, including a printable résumé. Netlify serves the static build and 72 permanent redirects.

## Develop and verify

Use Node.js 24.

```sh
nvm use
npm ci
npx playwright install chromium
npm run dev
```

Rerun `npm run generate` after changing content or static templates while Vite is live.

```sh
PORTFOLIO_PREVIEW=1 npm run verify
npm run test:e2e
npm run preview
node scripts/capture-redesign.mjs
```

Keep the preview server running in a separate terminal for screenshot capture. Use `CAPTURE_THEME=light` or `CAPTURE_THEME=dark` to choose a palette. The header appearance control follows your system until you choose a preference, which is then saved locally. The capture script records all three pages at nine widths, the 404, and résumé printing in `.research/redesign/`. Historical template comparison tools remain available through `npm run compare:reference` and `node scripts/capture-visuals.mjs`. The production build uses `CONTEXT=production SITE_URL=https://axvrma.com npm run build`. Netlify supplies the deployment context and preview origin. Review builds are noindex and distinguish draft content from professional recognition.

## Google Analytics

GA4 measurement ID `G-6LX0PRSXXC` is configured for Netlify production in `netlify.toml`. The next production build will include the Google tag on Home, Work and About; nothing has been deployed by this change. To change the property, update `GA_MEASUREMENT_ID` there (or override it in Netlify). Set it to an empty value to disable tracking and rebuild.

Manual production builds must supply the same environment explicitly:

```sh
CONTEXT=production SITE_URL=https://axvrma.com GA_MEASUREMENT_ID=G-6LX0PRSXXC npm run build
```

Local development, deploy previews, branch deploys and the 404 do not initialize tracking. Even a production artifact served locally stays inactive: its runtime origin must match `SITE_URL`. The asynchronous external bootstrap sends the standard page view once per document without blocking rendering. Advertising signals are disabled. Existing query parameters remain available to GA4 for campaign attribution; no demo inputs or custom user data are sent by application code.

After an authorized deployment, open Home, Work and About on the canonical domain and confirm visits in GA4 Realtime. Browser tests mock Google requests, so they verify loading and the security policy without creating real analytics events. No inline script permissions or Tag Manager container are required. The CSP permits the [Google-documented Analytics endpoints without Ads](https://developers.google.com/tag-platform/security/guides/csp#google_analytics).

## Project documentation

- [Implementation report](docs/implementation-report.md)
- [Reference audit](docs/reference-design-audit.md)
- [Content review register](docs/CONTENT-REVIEW.md)
- [Asset inventory](docs/ASSETS.md)
- [Routes and redirects](docs/ROUTES.md)
