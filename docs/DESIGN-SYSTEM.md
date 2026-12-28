# Portfolio design system

An alternative to the light product-page design, following the xAI analysis supplied by the owner: one near-black canvas, very large type at a single weight, monospaced labels and outlined pills. It uses no xAI logo, artwork or proprietary font. Everything lives in `src/style.css`.

## The idea

A port on the night shift. 32 charcoal containers spell "av.", scatter and restack over faint yard markings. The full stop is the only orange one, and always lands last.

## Rules

- **Colour.** `#0a0a0a` canvas and `#191919` cards, with no light mode. Orange, violet and pale blue appear in illustrations only, never as a signal to press. Muted text is `#8f9399`, slightly lighter than the reference, so it stays readable on cards.
- **Type.** Inter 400 for everything, with tight tracking at display sizes. Geist Mono in capitals for labels. Nothing is bold.
- **Copy.** A label, a headline and at most one line per band. Case studies and product stories are horizontal carousels with one idea per card, written in `content/case-cards.mjs`; the fuller record stays in `enterprise.mjs` and `products.mjs`.
- **Shape.** Actions are outlined pills. "Say hello" is the only filled one. Cards use an 8px radius.
- **Depth.** Hairlines, no shadows. Portrait and workshop photographs are black and white; product screenshots keep their colour.
- **Layout.** Left-aligned on a 1200px column. Pinned scenes set words beside the work from 1000px.
- **Breakpoint.** 834px switches to the menu button and single-column cards.

## Motion

- `data-scene="pin"`: a tall section with a sticky `.stage`. `--p` runs from 0 when it locks to 1 when it releases.
- `data-scene="view"`: `--p` runs from 0 when the element enters to 1 when it is centred.
- `data-reveal`: one entrance, once.
- Pages cross-fade with cross-document view transitions where supported.

Write a scene so that `--p: 1` is its finished state, because that is what visitors with reduced motion, without JavaScript and in print will see. The hero is the exception and rests at 0. The footer's Pause motion button stops everything that moves by itself; scroll-driven scenes still follow the scroll.

## Honesty

The invoice scene is labelled as an illustration with fictional data. BoxBay AI is labelled as a simulated yard. Metrics, photographs and articles still pass through the publication checks.
