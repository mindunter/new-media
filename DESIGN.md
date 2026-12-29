# New Media: design system

Dark, single page, for AI founders launching on X. The tokens live in `src/index.css`.

## Grid

One container, `.shell`: 1360px max width. Every section lays out on `.grid-12` inside it.

| Range | Columns | Gutter | Margin |
|---|---|---|---|
| Phones, under 640px | 4 | 16px | 16px (or the safe area) |
| Tablets, 640px and up | 8 | 24px | 32px |
| Desktop, 1024px and up | 12 | 24px | 48px |

Spans are written mobile-first: `col-span-full`, then `sm:col-span-*` (out of 8), then `lg:col-span-*` (out of 12). Never put an 8- or 12-column span on a phone.

- Section heading: 6 of 8 columns on tablets, 10 of 12 on desktop. Its note: 6 of 12, centred.
- Hero headline: all 12 columns, on one line from 1024px. `--hero-size` caps it so it never runs wider than the columns.
- Logo rows, the numbers panel, the writer tool and the globe panel: all 12 columns.
- Process cards: 6 and 6.
- Booking steps: 4, 4 and 4. The calendar: 10, starting at column 2.
- Footer: 6, 3 and 3.

The one measure cap is 60ch, for the paragraph in the full-width globe panel.

## Type scale

The scale has a ratio of 1.25 (a major third) on a 16px base. A fluid token only ever runs between two steps of the scale.

| Token | Range | Steps | Line height | Tracking | Face |
|---|---|---|---|---|---|
| `text-label` | 0.8rem | -1 | 1.4 | 0 | BDO Grotesk |
| `text-body` | 1rem | 0 | 1.5 | 0 | BDO Grotesk |
| `text-lead` | 1rem to 1.25rem | 0 to 1 | 1.4 | 0 | BDO Grotesk |
| `text-title` | 1.25rem to 1.563rem | 1 to 2 | 1.15 | -0.015em | EB Garamond |
| `text-subhead` | 1.563rem to 2.441rem | 2 to 4 | 1.05 | -0.025em | EB Garamond |
| `text-figure` | 1.953rem to 3.052rem | 3 to 5 | 1 | -0.03em | EB Garamond |
| `text-stat` | 3.815rem to 5.96rem | 6 to 8 | 0.95 | -0.04em | EB Garamond |
| `text-section` | 2.441rem to 4.768rem | 4 to 7 | 1.04 | -0.035em | EB Garamond |
| `text-hero` | 2.441rem to 5.96rem | 4 to 8 | 1 | -0.035em | EB Garamond |

Tracking gets tighter as the size grows, from 0 at body size to -0.04em on the figures. Weight stays at 440 for all display type; size and tracking set the hierarchy, not weight. (Pattern from x.ai and Linear: display type at regular weight, with negative tracking that scales with size.)

`text-stat` is only for the headline figures in the Launch analytics panel ($200M+, 16M+, 30+, 14+). It is the section's focal point, so it is the largest type outside the hero and section headings, and the label above each figure stays small and grey. The panel is one tile per row on phones and 2x2 from 640px, because four tiles in one row cannot fit the figures at this size.

EB Garamond (the `.headline` class) is for display, headings, numbers and the example lines. BDO Grotesk is for everything else. Never use Inter, and never use big sans-serif numbers.

## Hierarchy

Each section has one focal point (the Garamond heading), then one supporting line (`text-lead`, `text-soft`), then the details. Details are labels in `text-label` and `text-muted`, and body text in `text-soft`. Inside a card, the card heading is `text-subhead` and everything else is smaller.

## Surfaces

Near-black page, with hierarchy from a short ladder of surfaces, never from shadows or outlines (pattern from Linear's surface ladder):

| Token | Value | Use |
|---|---|---|
| `pane` (`.panel`) | rgb(5 7 14 / 0.78) | Cards and panes over the WebGL light |
| `inset` | rgb(0 0 0 / 0.55) | A pane inside a pane: the before-and-after example, the week list |
| `raised` | rgb(255 255 255 / 0.09) | Active row, form fields, quiet buttons |
| `hairline` | rgb(255 255 255 / 0.12) | 1px dividers inside a pane only, such as between the analytics tiles (x.ai and Linear both use a near-black hairline for dividers) |

Cards stay borderless. A hairline divides the inside of a pane; it never outlines a card.

## Colour

| Token | Value | Use |
|---|---|---|
| `--base` | #000 | Page background. The WebGL light is drawn over it. |
| `--fg` | #fff | Headings, figures, active states |
| `--soft` | #c9c9ce | Reading text |
| `--muted` | #929297 | Labels and dates (6:1 on black) |
| `cobalt` | #2f62ff (hover #4a78ff) | The one fill: primary buttons, the "30+ launches" pill |
| `--accent` | #8db6ff | The same blue, lighter for type on black: focus rings, progress bars, the live dot, active step labels |
| `.panel` | rgb(5 7 14 / 0.78) | Borderless dark panes |

Blue is the only accent, and it is rationed (pattern from Linear, where the accent only marks the brand, focus and the main action):

- **Cobalt fill:** the primary button ("Book a call", in the bar and the hero), the "30+ launches" pill, and the avatar in the writer's draft.
- **Light blue (`--accent`):** focus rings, the three progress bars (week, clock, character ring), the live dot, the active week step's date, the "The line people repeat" label and the writer's "Will post on" line.
- **Nowhere else:** no blue headings, blue cards or blue decoration. The WebGL light is the only large area of blue.

There is no amber, red, green or orange. Warning states use white plus words: for example, the character ring turns white within 20 characters of the limit and the text says how many are left or over.

Things that keep their own colour:

- Client and investor logos are one colour (white).
- The verified tick stays X's own blue, because it is part of X's interface.
- The launch posts keep their own photos and clips.

## Motion

**Entrance**, once per section, about 0.8s in all:

1. 0s: the heading rises word by word out of a mask (`Reveal`, 0.035s apart, 0.5s each).
2. 0.25s: the supporting line.
3. 0.3s onwards: the cards, 0.08s apart (`Rise`, 0.5s).

Screen readers get the plain sentence; the split words are `aria-hidden`.

**Scroll-linked**, driven by scroll progress and using transforms only:

- The hero post row drifts with the scroll on screens 640px and wider. On phones it steps one card at a time instead.
- The week bar fills, and its steps open, from T−7d to T−0.
- The launch-hour clock runs from T+0m to T+60m.
- The globe turns.

**Hero light** (`Backdrop.tsx`):

- On load, a pool of blue rises and settles behind the headline.
- It leans a little towards the mouse or pen; touch does not move it.
- It fades as the hero scrolls away.
- Grain is low. It draws at full rate only while scrolling, pointing or settling, and at 30fps otherwise.
- The canvas is at most 1500px wide.

**Reduced motion:**

- `MotionConfig reducedMotion="user"` drops all movement and keeps plain fades. Every heading word stays in place.
- The WebGL light, the globe and the post row show a still frame.
- The clock and week bar still follow the scroll, because the reader moves them.

Never: parallax on text, scroll-jacking, or layout-changing animation.

**Pause:** one button in the hero ("Pause moving content") stops everything that moves by itself: the post row, the clips, the logo rows, the globe, the example cycle and the light's drift (WCAG 2.2.2). It sets `data-paused` on `<html>` (`setPaused` in `src/lib/utils.ts`). It is hidden under reduced motion, where nothing moves anyway.

**Clips:** in the hero row only one clip plays, on the card nearest the middle. The other cards show their still frame. A second video on screen halved the frame rate in testing (`qa/fps-clips.mjs`). Clips stop when the row is off screen or paused.

## Interaction

- Focus ring: 2px `--accent`, offset 3px, on everything (`:focus-visible`, plus `:focus-within` on the date field for its calendar button).
- Anchors and focus stay clear of the floating bar (`scroll-padding-top` and `scroll-margin-top` of 88px).
- The floating bar fits at 320px: below 380px it scales to 0.9 (0.8 below 350px) with taller links, so targets stay at least 44px.
- Hit targets: at least 44px on phones and at least 24px on desktop. Footer links are 26px on desktop.
- Launch post cards are not links.
- Example content is labelled as an example: "Northdesk" in the writer tool, and the "Example" header on the before-and-after card.

## References

Patterns studied, not copied, from the local awesome-design-md library: x.ai (hairlines and metric framing on near-black, display at regular weight with scaled tracking), linear.app (single rationed accent, surface ladder without shadows), vercel (dividers as quiet hairlines, no extra accent colours).
