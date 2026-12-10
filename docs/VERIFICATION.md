# Portfolio verification

Run `npm run verify` and `npm run test:e2e` with Node.js 24. The first command runs content and publication checks, TypeScript and the Netlify-compatible production build. Playwright covers navigation, keyboard behavior, accessibility, legacy redirects, FAQ, editorial dialogs, recognition movement, photo expansion, fonts and loading. All three pages are checked at nine viewport sizes, including 320px. Browser coverage also exercises four interactive demos at narrow widths and checks résumé print isolation.

Run `node scripts/capture-redesign.mjs` against the built preview for current screenshots and résumé print evidence in `.research/redesign/`.

For historical template comparison only, run `npm run compare:reference` with the static preview listening on port 4173, or set `PORTFOLIO_URL`. The script captures both sites using Chromium with reduced motion and captures resized section evidence from the full-page frames. It reports raw pixel match, mask coverage, masked pixel match and DOM geometry deltas. Static frames align at the original page origin, and extra page height contributes to the result.

Run `node scripts/capture-visuals.mjs` for motion-enabled interaction frames. See the [implementation report](implementation-report.md) for measured results.

`tests/browser/appearance.spec.js` verifies system appearance, persistent user choice, cross-tab synchronization, blocked storage, initialization before the main module, the no-script palette, and light-mode layouts at all nine widths. Both palettes are checked with Axe on all three pages at mobile and desktop widths, including expanded forms and the certificate dialog.

The deployment registry has a unit check for all twelve supplied projects, safe unique custom domains and the preserved Auditbench desktop download. `tests/browser/playground.spec.js` checks all launch actions, BoxBay simulation qualifications, hover feedback, reduced motion and opening dialogs while motion is paused. The latest external URL check returned HTTP 200 for all twelve custom domains and their supplied Netlify targets; this verifies reachability rather than product functionality.
