# Design

The visual system for axvrma.com. The first half records what was measured on [spacexsi.com](https://spacexsi.com/) on 28 December 2026, in its light theme at 1440px and 390px wide. The second half says how this site uses it, and where it goes its own way.

## Reference: spacexsi.com

**Character.** A technical drawing on pale paper. Small type, square corners, thin lines and a lot of air. Almost everything is black, white and grey, so one blue and a few red marks carry the page. The only artwork is plotted dots.

### Color

| Role | Light | Dark |
| --- | --- | --- |
| Page | `#f4f5f6` | `#000000` |
| Card | `#ffffff` | `#141414` |
| Text | `#000000` | `#ffffff` |
| Secondary text | black at 60% | white at 60% |
| Hairline | `#e0e1e2` | `#292929` |
| Primary button | black, white label | white, black label |
| Secondary button | `#e0e1e2`, black label | not measured |
| Accent | `#0055ff` | `#0055ff` |
| Mark | `#ff1a1a` | `#ff1a1a` |

Dark values come from the site's stylesheet, not from a rendered page.

### Type

One proprietary sans throughout, and a wide display face for product names. Three sizes do nearly all the work.

| Use | Size / line | Weight |
| --- | --- | --- |
| Headlines, including the first | 32 / 40 | 500 |
| Card titles, lead sentence | 20 / 32 | 400 |
| Everything else | 14 / 24, buttons 14 / 20 | 500 |

### Layout

- 1232px of content with 104px margins at 1440. 16px margins on a phone.
- A 64px header, and headlines that sit 16px above a ruled line.
- Cards touch, separated by 1px of page color. Padding is 24px. Rows are 232px tall.
- One black card per group provides the contrast. There are no shadows and no rounded corners.

### Components

- **Ruled line.** A hairline whose first 8px are red. It opens every section.
- **Section opening.** A 16px blue square holding an icon, a grey label, then the headline. An outlined link can sit at the far right.
- **Button.** 32px tall, square, 14px label, small chevron.
- **Cut-out sentence.** The lead line sits on white strips that hug the text, over the artwork.
- **Notice.** A bordered strip with a blue tag, a title and a grey link.
- **Plotted surface.** Smooth, still curves made of dashes about 2px long and 1px thick, at roughly 40% strength. Blue lines are dense, with a gap of about 2px; red ones are sparse, with 11px or more. Only the dashes move, sliding along their line. The drawing bleeds out of its card.
- **Checklist rows.** A heading on the left, ticked rows on the right.

## This site

**The idea.** I build what isn’t there yet. One headline, one quiet drawing and the work. The six fields under the hero link straight to something built in each.

### What we keep

The paper, the ruled line, square touching cards, the blue square labels, the cut-out sentence and the notice strip. Tokens live at the top of `src/style.css`.

### What we change

- **The hero is one ribbon.** A single band of fine dotted lines crosses the page and turns over twice. The lines stay still and the dots slide along them. It never changes shape and does not react to the pointer.
- **The red tick measures.** In the header it grows into a reading line. On the open product it shows how long until the next one.
- **The bench.** Product names on the left, one product on the stand. It tours itself on wide screens until someone picks one, and becomes a simple accordion on phones.
- **Plots that explain.** Each drawing in `src/plots.js` tells its story in lines: tangled ones settle into rows for invoice automation, separate peaks for regional forms, two strands joining for design and engineering, eight hours of a clock for the hackathon.
- **The mark** is an A whose crossbar has not arrived yet, for “I build what isn’t there yet.” Turned over it is a V, the other initial. In the header the V turns into the A and a red block slides in to finish it, then it rests for 11 seconds.
- **A visible theme switch** in the footer. The first visit follows the system setting.
- **Larger page titles.** 32 to 56px, so a page with little text still opens with weight.
- **Inter** instead of the proprietary typefaces. No logo, artwork or copy from the reference is used.
- **Taller targets on touch screens.** 44px instead of 32px.

### Rules

- Blue marks a label or a live selection. Red is only ever a tick, a dot or the block in the mark. Neither colors a paragraph.
- One `.inverse` card per group.
- One headline and at most one line per section. Case studies are carousels with one idea per card, written in `content/case-cards.mjs`.
- Photographs of people and places are black and white. Product screenshots keep their color.
- Copy names more than one industry. Logistics is one field among several.
- Prototypes, simulated data and placeholders are labeled where they appear. Uncleared metrics stay out.

### Motion

- Entrances move 16px, once, and sideways inside a carousel so nothing hangs below the row. Ruled lines draw from the red tick.
- Everything that moves on its own stops with "Pause motion". Drawings run only while visible.
- With reduced motion, nothing cycles and every section is shown complete. Without canvas the drawings are simply absent. Without JavaScript every product is listed open.
- Printing the résumé is always black on white, in either theme.
