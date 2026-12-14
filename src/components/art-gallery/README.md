# ArtGallery

A wall of artworks. Choosing one lifts it out of the wall into a lightbox, the thumbnail itself
growing into the large view; swipe down or press Escape and it goes back to its place.

## Spec

**At rest.** A grid of artworks at their true proportions, bottom-aligned like works hung on a
common line, each with a short caption (title, artist, year) underneath. Thumbnails have a
`radius.lg` corner and a soft two-layer shadow. Nothing moves.

**Opening.** The thumbnail morphs into the lightbox through a shared `layoutId` (`spring.layout`);
its corner radius animates from `radius.lg` to `radius.xl` through motion so it stays correct while
scaling. The scrim (`--su-scrim` with a background blur) fades in over `dur.slow`, `ease.out`. Once
the morph has mostly landed, the caption (title, artist, year, medium) and controls fade in
(`dur.base`, delayed by ~60% of the morph) — one thing leads, the rest follow.

**Navigating.** Left/Right arrows (or the Previous/Next buttons) change the artwork. The new one
slides in from the direction of travel (`spring.snappy` for position, `dur.base` opacity) while the
old one slides out the other way with a `distance.crossfadeBlur` blur (`exitDur(dur.base)`). The
caption crossfades. Navigation never re-plays a morph from the grid.

**Drag to close.** The artwork follows a vertical drag 1:1 downward (upward gets
`gesture.rubberBand` resistance), shrinking slightly and fading the scrim as it goes. On release,
velocity decides first (`> gesture.flingVelocity` down closes, up keeps it open), then distance
(`> gesture.dismissDistance` of its height closes). Otherwise it springs back (`spring.snappy`,
carrying the release velocity). Closing from a drag morphs back from where it was dropped.

**Closing.** The artwork morphs back into its thumbnail (the thumbnail of the artwork currently
shown, so after navigating it returns to the right place). Controls fade out first
(`exitDur(dur.fast)`); the scrim fades over `exitDur(dur.slow)`.

**Patterns.** Shared element (`layoutId`, §4 Layout), dialog (§4 Popovers, menus, dialogs), drag /
fling with velocity-first release (§4 Drag), choreographed caption. Tokens: `spring.layout`,
`spring.snappy`, `radius.lg`, `radius.xl`, `dur.fast|base|slow`, `ease.out`, `exitDur`,
`gesture.flingVelocity|dismissDistance|rubberBand|clickSlop`, `distance.crossfadeBlur`.

### API

```tsx
<ArtGallery
  aria-label="Spring exhibition"
  items={works}
  getKey={(w) => w.id}
  getLabel={(w) => `${w.title}, ${w.artist}`}
  getAspectRatio={(w) => w.width / w.height}
  renderArtwork={(w) => <img src={w.src} alt="" className="size-full object-cover" />}
  renderCaption={(w, view) => <Caption work={w} detailed={view === "lightbox"} />}
/>
```

| Prop | Type | Notes |
|---|---|---|
| `items` | `T[]` | Artworks in order. |
| `getKey` | `(item: T) => string` | Stable key per item. |
| `getLabel` | `(item: T) => string` | Accessible name of the thumbnail button and the dialog. |
| `renderArtwork` | `(item: T) => ReactNode` | The artwork; fills its box (use `size-full`, `object-cover`). Rendered twice-safe (grid and lightbox). |
| `renderCaption` | `(item: T, view: "grid" \| "lightbox") => ReactNode` | Optional caption under the thumbnail and in the lightbox. |
| `getAspectRatio` | `(item: T) => number` | Width / height. Default `4 / 5`. The thumbnail and the lightbox share it so the morph never distorts. |
| `openIndex` / `defaultOpenIndex` / `onOpenIndexChange` | `number \| null` | Which artwork is open; `null` when closed. |
| `labels` | `{ close?: string; previous?: string; next?: string }` | Button names. |
| `className`, rest | | Spread on the root `ul` (override columns with `grid-cols-*`). |

### Edge cases

- **Empty list:** an empty grid; nothing to open.
- **One item:** Previous/Next are disabled; arrows do nothing.
- **First / last artwork:** the corresponding button is disabled; no wrap-around.
- **Long captions:** wrap; the lightbox reserves space below the artwork so it never overlaps.
- **Very tall or very wide artwork:** the lightbox size is `min(available width, available height ×
  ratio)`, so it always fits.
- **Fast repeated input:** arrows commit immediately; extra slides stack as short keyed exits.
  Close during an open morph retargets back to the thumbnail.
- **Controlled index out of range:** treated as closed.
- **Resize while open:** the lightbox sizes with CSS (`min()` / `svh`), nothing cached.
- **SSR:** the grid renders; the lightbox (a portal) renders only after hydration.
- **Real images:** thumbnails other than the open one are re-mounted when the lightbox opens and
  closes (to swap their shared-element ids); cached images don't flash, but very heavy media may
  want `decoding="async"` and fixed sizes.

### Accessibility

Thumbnails are buttons (`aria-haspopup="dialog"`) named by `getLabel`, inside a list. The lightbox is
`role="dialog"` + `aria-modal="true"`, named by the current artwork; it is portaled to `body`, every
other `body` child is `inert` while open, and page scrolling is locked. Focus moves to the Close
button on open, Tab / Shift+Tab are trapped, Escape closes, and focus returns to the thumbnail of
the artwork being shown. A `role="status"` region announces "Title, Artist — 3 of 8" on
navigation. Buttons are 44 × 44px with a visible focus ring. Clicking the scrim closes.

**Reduced motion:** no morph, no slides, no drag. The lightbox crossfades in and out at
`dur.fast`; navigating crossfades the artwork at `dur.fast`.

### Acceptance checks

1. Each artwork is a button named by its label in a list. *(unit)*
2. Clicking opens a modal dialog named by the artwork; focus moves into it; the rest of `body` is
   `inert`. *(unit)*
3. Escape closes, `inert` is removed, and focus returns to the thumbnail. *(unit)*
4. ArrowRight / ArrowLeft move between artworks, clamp at the ends, announce the position, and
   closing after navigating focuses the new artwork's thumbnail. *(unit)*
5. Tab and Shift+Tab stay inside the dialog. *(unit)*
6. Controlled `openIndex` opens and closes; `onOpenIndexChange` reports changes. *(unit)*
7. A fast short downward fling closes; a slow short drag springs back. *(e2e)*
8. Reduced motion: opening shows the dialog with no shared-element morph (the thumbnail stays in
   place). *(unit + e2e screenshot)*

## Notes

- Animates `transform` and `opacity`; `filter` (2px) only on the outgoing artwork of a swap. The
  morph is motion's layout projection (transform + corrected `borderRadius`).
- Drag position, drag scale and scrim fade are motion values; React renders once per open, close
  or navigation.
- Local constants (proposed tokens): `NAV_SLIDE = 64` px (artwork slide on navigation),
  `DRAG_SCALE_MIN = 0.88` / `DRAG_RANGE = 480` px (how much a dragged artwork shrinks and over what
  distance), `CAPTION_DELAY = spring.layout.duration × 0.6`, `MORPH_HOLD = spring.layout.duration`
  (how long the lightbox layer stays mounted on close so the morph can finish over the scrim).
