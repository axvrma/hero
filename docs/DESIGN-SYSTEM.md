# Portfolio design system

The portfolio uses a restrained editorial layout for engineering hiring audiences. Dark mode combines navy surfaces, warm white text and muted mint accents; light mode uses warm off-white surfaces, dark ink and forest-green accents. Both palettes connect the homepage, Work, About and 404 pages. `src/tokens.css` owns the shared colors, fonts, container width, gutters and control sizes; `src/style.css` owns layout and responsive behavior.

## Typography and layout

Manrope is the heading face and Inter is the body and interface face. Both are self-hosted with their existing SIL OFL notices. The optional licensed Pockota build support remains available, while the new design uses Manrope. Desktop hero type scales up to 66px; mobile hero type scales between 34 and 44px. Body copy defaults to 16px, with smaller labels and supporting details.

Content uses a fluid container up to 1160px with 20–48px gutters. Section headings align left and pair with short supporting descriptions. Selected work uses a native horizontal scroll-snap carousel with content-driven card heights, previous/next controls, a slide counter and keyboard navigation; illustrations have separate captions describing their scope. Detail pages use labeled case outlines, native disclosures and project screenshots. The Work product grid collapses from two columns to one below 810px. The header switches to mobile controls at the same breakpoint.

## Homepage and interactions

The homepage sequence is introduction, static employer marks, selected work, engineering capabilities, recognition, About, writing, and FAQ/contact. The primary CTA leads to selected work; the secondary CTA opens the existing résumé. Existing fragments and all legacy redirect targets remain available.

Employer marks remain static. Selected work supports touch swiping and Arrow/Home/End keys without autoplay; the original fragment links still reveal their target cards. Recognition moves only through user interaction. Brief section reveals, hover transitions and carousel scrolling respect reduced motion and the footer motion control. The FAQ stays available at every width. Core content, navigation and native disclosures work without JavaScript; scripts enhance menus, dialogs and demos.

## Content and print

Publication checks, asset clearance, metric attribution, redacted certificates and preview/production filtering remain unchanged. Enterprise art is labeled as conceptual, and BoxBay AI retains its simulation qualification. The résumé print view includes the owner's name and contact details, hides site navigation and unrelated sections, and uses an A4 layout.

## Visual review

Run `node scripts/capture-redesign.mjs` against the built preview to capture all three pages at nine viewport widths, a résumé print PDF and the 404. Output goes to the ignored `.research/redesign/` directory. `CAPTURE_DIR`, `CAPTURE_LABEL` and `PORTFOLIO_URL` override its destination, prefix and origin. The historical Personal Folio reference comparison remains available as an archive tool; template pixel similarity is no longer a design acceptance criterion.

## Work and About layouts

Work opens with an independent-product spotlight and a three-part index. Enterprise studies use a title/summary column beside the problem, contribution and outcome. Independent products use a screenshot-led gallery, with typography-led previews where no screenshot exists. Prototype qualifications, original archive material and demos remain available. Opening a deep link expands the relevant engineering disclosure even when it sits inside the new case-content wrapper.

About pairs the personal introduction with the owner-supplied portrait, then presents a chronological career timeline, existing engineering principles, leadership reflections and a workshop composition. The résumé separates experience and education on wide screens and presents recognition across the full document width. Printing restores a single reading flow and excludes unrelated sections.

## Appearance

`public/theme.js` is a small synchronous external script loaded before styles, consistent with the existing self-only CSP. It sets the initial palette from `axvrma-theme` local storage when a valid explicit choice exists, otherwise from the system color scheme. The header toggle persists a choice, updates the browser theme color, and synchronizes other open tabs. Unavailable storage falls back to the system and an in-page choice. Without JavaScript, CSS follows the system palette and hides the inactive toggle. Print styles always use a light palette.

Set `CAPTURE_THEME=light` or `CAPTURE_THEME=dark` when running `scripts/capture-redesign.mjs` to reproduce each palette; the capture script defaults to dark for consistent historical screenshots.

## Icons, motion and the live playground

The shared `src/components/icons.mjs` helper renders consistent decorative outline SVGs into static HTML. Navigation, CTAs, disciplines, project types, career chapters, principles and workshop interests now use these icons alongside visible labels. No icon fonts, external image services or client icon package are required.

Home features six launchable playground projects; Work lists all twelve custom domains supplied in the owner's 10 December DNS screenshot. The directory is generated from `content/deployments.mjs`, reusing the product and hackathon registries. Feature OS has a browser-experiment tile, BoxBay AI has a simulation launch action, Luminescent uses its verified custom domain, and Auditbench exposes its website while retaining its desktop download. Directory labels distinguish product websites from prototypes and simulations.

Motion includes initial hero entrances, staggered viewport reveals, icon feedback, card lifts, image previews, animated native disclosures and dialogs, and a short theme crossfade where View Transitions are supported. Hover movement is disabled for reduced motion and when the footer motion control is paused. Those modes also disable entrances, pulsing and transitions. All content and launch links remain usable without JavaScript.

## Navigation hierarchy

The header contains Home (`/`), Work (`/work`) and About (`/about`), with `aria-current="page"` on the active destination. The mobile menu uses these same page destinations.

A fixed right-hand rail provides local section navigation with short horizontal markers, hover/focus labels and an active-scroll state. Home exposes Work, Hackathons, About and FAQ. Work exposes its live directory, enterprise studies, products, experiments and archive; About exposes story, approach, workshop and résumé. The rail remains reachable without JavaScript and reserves a narrow gutter on smaller screens so markers do not cover content. Printing hides it.

The homepage now has a dedicated Hackathons section after selected work, with Excuse Generator 3000, Business Shield and PopPay. Home and Work reuse the same card renderer and source records, including the existing result labels, screenshots, live demos and source links. The homepage's existing `#hackathons` URL now lands on this full section. The résumé institution heading uses the owner's requested display name, “Indian Institute of Technology Guwahati.”

A decorative fixed background spans all pages with two broad SVG ribbons filled with mint-to-blue gradients and softened edges. They drift and rotate gently on 24- and 32-second cycles at 40% layer opacity over a soft static tint, with colors defined for both themes. It sits behind the document in an isolated stacking context, never accepts pointer input and occupies viewport space without changing document flow. The existing pause control and reduced-motion setting stop its animations; printing excludes it. No canvas loop, image download or animation dependency is needed.
