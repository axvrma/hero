# Portfolio design system

A product-page language: full-width tiles, very large type, one idea per screen, and motion tied to scrolling. It follows the Apple analysis in [awesome-design-md](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/apple/DESIGN.md) without using Apple's logo, product imagery or fonts. Everything lives in `src/style.css`.

## The idea

Abhishek builds software for moving containers. So the hero is 32 containers spelling "av.", which scatter and restack as you scroll. The blue one is always the full stop, and always lands last.

## Rules

- **Colour.** White, parchment `#f5f5f7` and black tiles. Blue is the only accent and means "you can press this": `#0066cc` on light, `#2997ff` for links on black. Product artwork brings its own colour. There is one palette and no theme switch; the tiles alternate instead.
- **Type.** San Francisco in Safari, bundled Inter elsewhere. Weights 400 and 600. Headlines use tight leading and tracking.
- **Copy.** A name, a headline and at most one line per tile. Case studies and product stories are horizontal carousels with one idea per card, written in `content/case-cards.mjs`; the fuller record stays in `enterprise.mjs` and `products.mjs`.
- **Shape.** Tiles are square and touch. Cards use an 18px radius. Primary actions are pills. Controls are 44px circles.
- **Depth.** One shadow, reserved for product imagery.
- **Breakpoint.** 834px switches to the menu button and single-column tiles.

## Motion

- `data-scene="pin"`: a tall section with a sticky `.stage`. `--p` runs from 0 when it locks to 1 when it releases.
- `data-scene="view"`: `--p` runs from 0 when the element enters to 1 when it is centred.
- `data-reveal`: one entrance, once.
- Pages cross-fade with cross-document view transitions where supported.

Write a scene so that `--p: 1` is its finished state, because that is what visitors with reduced motion, without JavaScript and in print will see. The hero is the exception and rests at 0. The footer's Pause motion button stops everything that moves by itself; scroll-driven scenes still follow the scroll.

## Honesty

The invoice scene is labelled as an illustration with fictional data. BoxBay AI is labelled as a simulated yard. Metrics, photographs and articles still pass through the publication checks.
