# AXVRMA portfolio redesign — 10 December 2026

> Superseded. This records the 10 December 2026 design. The current one is described in [the design system](DESIGN-SYSTEM.md) and [verification](VERIFICATION.md).

The portfolio now uses an editorial design aimed at engineering hiring managers, with complete light and dark palettes and more distinct Work and About layouts. The introduction names Abhishek's current role, leads with his engineering work and offers selected-work and résumé actions. An owner-approved portrait, static employer marks, numbered sections and concise case-study outlines replace the former template's decorative rings, ribbon, stickers and continuous motion.

## Delivered behavior

- Home presents all four featured stories in a swipeable scroll-snap carousel with previous/next controls, a slide counter and keyboard navigation, then presents engineering capabilities, user-controlled recognition, About, compact writing links, and an always-available FAQ/contact section.
- Featured stories distinguish the problem, personal contribution and outcome. Conceptual enterprise illustrations and the BoxBay AI simulation retain explicit qualifications.
- Work opens with an Atlas spotlight and a category index, then uses editorial case outlines beside their project summaries, a screenshot-led product gallery, experiment cards and a separate archive. Enterprise cases, all seven independent products, experiments, archives and demos remain accessible.
- About combines a personal introduction, chronological career timeline, engineering principles linked to case studies, leadership reflections, influences and workshop imagery. The résumé separates experience and education, then presents recognition across its full width. The 404 shares the typography, appearance control and navigation. Résumé printing adds the owner's name and contact details, isolates career content, uses A4 margins and avoids splitting individual career/education/recognition entries where possible.
- Appearance follows the system until the visitor explicitly chooses light or dark. The external head script remembers the choice, synchronizes open tabs, updates browser chrome and handles blocked storage without weakening the CSP. CSS supplies the no-script system fallback.
- Manrope headings and Inter body text use existing local font files. The optional licensed-font build support is preserved. No frameworks or runtime dependencies were added.
- All 72 permanent redirects, fragment targets, metadata, canonical behavior, structured data, sitemap, preview noindex handling and Netlify settings are retained.
- Publication rules continue to exclude restricted metrics, uncleared photographs, production article drafts and sample testimonials. Existing source status and team attribution remain intact. Outstanding editorial approvals are still recorded in [the review register](CONTENT-REVIEW.md).

## Dependency setup

Used Node 24.24.0, ran `npm ci` and installed/verified Playwright Chromium through `npx playwright install chromium`. The initial install reported five dependency vulnerabilities. `npm audit fix` updated compatible lockfile dependencies without force or changes to the package manifest; the subsequent audit reported zero vulnerabilities.

## Verification

| Check | Result |
| --- | --- |
| `PORTFOLIO_PREVIEW=1 npm run verify` | TypeScript, 25 unit tests and checked preview build passed |
| `npm run test:e2e` against preview | 13 browser tests passed |
| `CONTEXT=production SITE_URL=https://axvrma.com npm run build` | Passed, including all 72 redirect targets and local references |
| `npm run test:e2e` against production | 22 browser tests passed, including deployment links, motion pause/reduction, carousel behavior, theme persistence, system changes, blocked storage, cross-tab synchronization and no-script access |
| Responsive layout | All three pages checked in both themes at 1920, 1440, 1280, 1024, 768, 430, 390, 375 and 320px; no page overflow or clipped card content |
| Accessibility | Tested Axe rules passed at 390 and 1440px on all three pages in both themes, including expanded forms and the certificate dialog; keyboard, menu, skip link, focus restoration and no-JavaScript navigation passed |
| Interactions | FAQ, reading dialog, photo viewer, motion control, deep-linked disclosures, four demos at 320px, and print isolation passed |
| Assets and browser errors | Local images decoded successfully; no console or page errors in tested page loads |
| Visual inspection | Desktop/mobile baselines, 27 redesigned page captures, 404, and rendered résumé pages reviewed |

## Lighthouse

Lighthouse 13.6.0 audited all three production-configured pages on the local static server using mobile simulated throttling and the default light appearance.

| Page | Performance | Accessibility | Best practices | SEO | LCP |
| --- | --- | --- | --- | --- | --- |
| Home | 97 | 100 | 100 | 100 | 2.6 s |
| Work | 95 | 100 | 100 | 100 | 2.7 s |
| About | 99 | 100 | 100 | 100 | 2.1 s |

Home and Work show the latest icon/motion pass; About shows the preceding page-revamp audit. These are local lab results, not field measurements. The latest homepage result is in [lighthouse-summary.json](lighthouse-summary.json); page-specific reports are in `.research/icons-motion/lighthouse-work/` and `.research/pages-and-themes/lighthouse-about/`.

## Review artifacts and reproduction

Run `node scripts/capture-redesign.mjs` against the built preview server. It writes full-page captures at nine viewport sizes, desktop/mobile viewport captures, a 404 capture and a résumé PDF into the ignored `.research/redesign/` directory. `CAPTURE_LABEL`, `CAPTURE_DIR`, `CAPTURE_THEME` and `PORTFOLIO_URL` customize the run. Dark is the capture default; the website follows system appearance until a choice is saved.

The current workspace includes `before-home-desktop.png`, `before-home-mobile.png`, corresponding Work/About baselines, `after-home-1440-viewport.png`, `after-home-390-viewport.png`, all 27 page captures, and the final résumé print capture. The earlier redesign captures used the review build. The latest `.research/pages-and-themes/` captures include all three pages at nine sizes in each palette, light/dark viewport captures and three-page résumé print evidence from the production build. Lighthouse and the final build also use production filtering. Historical reference tools remain available, but similarity to the previous template is no longer an acceptance criterion.

The local production preview is available on port 4173. This work did not publish or deploy the site.

## Icons, motion and deployed projects

The owner supplied a DNS screenshot with twelve project deployments. Direct HTTPS GET checks on 10 December 2026 returned HTTP 200 for each custom domain and its Netlify target. These checks establish reachability, not complete functional validation. The local check evidence is `.research/icons-motion/deployment-check.json`.

The site now renders a shared outline-icon set across navigation, actions, skills, projects, principles and the personal timeline. Motion adds staggered entrances, card and icon hover feedback, image previews, native disclosure expansion, dialog entrances and supported theme crossfades. Reduced motion and the footer pause control remove the spatial animation while keeping interactions available.

A six-project Home playground links into a full twelve-project Work directory. Feature OS is included as a feature-phone browser experiment. BoxBay AI gains an explicit simulation launch link with its qualifications preserved. Auditbench retains the desktop download and gains its public website action; Luminescent uses the custom domain. Servio's obsolete TLS warning is replaced with its still-relevant desktop-runtime boundary after the supplied custom domain passed the current check. Existing product source identities and legacy redirects remain intact.

Final captures for this pass are in `.research/icons-motion/`, including light/dark Home, Work and About at desktop/mobile sizes and dedicated playground/directory captures. The detailed case-study registry still has seven independent products; the additional live directory intentionally does not fabricate case studies or source repositories for newly supplied deployments.

The final performance pass preloads the self-hosted Inter body font to avoid a font-swap layout shift and serves the existing approved 480px portrait variant to mobile hero visitors. Desktop source choices and the original portrait assets are preserved.

## Page navigation and section rail

Home, Work and About in the header now open their canonical pages and mark the active page. A separate fixed right rail uses horizontal section markers with hover/focus labels and scroll tracking. The homepage rail links to Work, About and FAQ; secondary pages expose their own local sections. A compact reserved gutter keeps markers clear of text at narrow widths. The mobile menu's former empty-fragment selector path was removed so page navigation cannot trigger an invalid-selector exception. Checks cover desktop/mobile routing, local anchors, focus, scrolling, no-script access and both appearance modes.

## Updated profile portrait

The owner supplied a replacement portrait on 10 December 2026. Home's hero, About preview and contact thumbnail, plus the detailed About introduction, now use that single approved asset with responsive 480px, 240px and 128px JPEG sources. Color is preserved and face positioning is adjusted for the existing portrait, square and thumbnail frames. Former travel/casual captions were removed; historical recognition and workshop imagery remain associated with their original records. TypeScript, 25 unit tests, production output checks, responsive layouts at nine widths, local image loading and light/dark accessibility passed for this update.

## Homepage hackathons and institution display

Home now includes a dedicated Hackathons section after selected work, showing Excuse Generator 3000, Business Shield and PopPay with their existing results, screenshots, live demos and repository links. The shared card renderer keeps Home and Work consistent, and the right rail includes the new section. Existing `/#hackathons` links now reach the dedicated section rather than the carousel preview. The education institution heading is “Indian Institute of Technology Guwahati” as requested; certificate evidence and its provenance are preserved.

## Fixed ambient background

The shared shell includes a viewport-fixed decorative canvas with drifting glows, a subtle grid and floating particles. Its position remains independent of page scrolling, its colors follow appearance tokens, and it cannot intercept clicks or focus. Pause motion and reduced motion disable its animations; the print view hides it. Browser coverage verifies these behaviors on all three canonical pages.
