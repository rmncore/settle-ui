# HoverImage

A typographic index — one item per row, set large — where hovering a row brings its image up in a
small floating frame that trails the pointer.

## Spec

**At rest.** A full-width list of rows separated by hairlines. Each row is a real link or button with
the item's name set large on the inline-start side and quiet metadata (discipline, year) on the end.
No image is visible.

**Hover (fine pointer only).** Entering a row lifts a frame into view at the pointer: scale
`scale.enter` → 1 and opacity 0 → 1 over `dur.base` with `ease.out`. The frame follows the pointer
through `useSpring(spring.soft)`, never 1:1, so it trails slightly and settles. Horizontal speed of
the smoothed position tilts the frame (`useVelocity` → mapped to ±`gesture.maxTilt`, clamped), so a
quick sweep leans it like a card held loosely. The other rows dim to `--su-muted` (colour,
`dur.fast`, `ease.standard`) so the hovered name leads.

**Moving to the next row.** The frame never closes and reopens. It keeps following, and inside it
the new image slides in from the direction of travel (down the list → from below) while the old one
fades out with a `distance.crossfadeBlur` blur and drifts the other way (`dur.base` in, `exitDur`
out, `ease.out`).

**Leaving the list.** The frame shrinks back to `scale.enter` and fades over `exitDur(dur.base)`.
Re-entering mid-exit retargets from where it is.

**Keyboard focus.** A `:focus-visible` row shows its image anchored beside the row (two-thirds of the
way across, vertically centred on the row; mirrored in RTL). Tabbing through the rows glides the
frame between anchors with the same spring and the same image swap.

**Touch / no hover.** No frame on tap; rows behave as plain links. Keyboard focus still shows it.

**Patterns.** Pointer-following through `useSpring` with clamped tilt (§4 Press and hover);
crossfade with blur on the outgoing layer (§3). Tokens: `spring.soft`, `scale.enter`, `dur.base`,
`dur.fast`, `ease.out`, `ease.standard`, `gesture.maxTilt`, `distance.crossfadeBlur`, `exitDur`.

### API

```tsx
<HoverImage
  aria-label="Selected work"
  items={projects}
  getKey={(p) => p.id}
  getHref={(p) => `/work/${p.id}`}
  renderRow={(p) => (
    <>
      <span>{p.title}</span>
      <span>{p.year}</span>
    </>
  )}
  renderMedia={(p) => <img src={p.image} alt="" className="size-full object-cover" />}
/>
```

| Prop | Type | Notes |
|---|---|---|
| `items` | `T[]` | Rows in order. |
| `getKey` | `(item: T) => string` | Stable key per item. |
| `renderRow` | `(item: T) => ReactNode` | Row content (the accessible text of the link/button). |
| `renderMedia` | `(item: T) => ReactNode` | Image for the frame. Decorative: rendered `aria-hidden`. |
| `getHref` | `(item: T) => string \| undefined` | When it returns a string the row is a link; otherwise a button. |
| `onSelect` | `(item: T) => void` | Called when a row is activated (link or button). |
| `frameSize` | `{ width: number; height: number }` | Frame size in px. Default 260 × 325. |
| `className`, rest | | Spread on the root `div`. |

### Edge cases

- **Empty list:** renders an empty list; no frame.
- **One item:** works the same; no swap.
- **Long names:** rows wrap; the frame is out of flow, so wrapping never shifts layout.
- **Fast sweeps across many rows:** each row change only swaps one keyed layer; exiting layers are
  short and stacked under the new one, so nothing piles up or sticks.
- **Pointer leaves mid-swap / re-enters mid-exit:** the frame's presence animation retargets.
- **Frame first appears:** the spring jumps to the pointer so it never flies in from a corner.
- **Resize / scroll:** positions are measured from the list on every event, never cached.
- **RTL:** the keyboard anchor mirrors to the inline-start side.
- **SSR:** renders the list with no frame (the final, no-JS state).

### Accessibility

Root contains a `ul`; each row is a real `<a>` or `<button>` whose text is the content. The frame
and images are `aria-hidden` and `pointer-events: none`, so they never steal clicks or announce.
Focus ring via `:focus-visible`. Rows are at least 44px tall.

**Reduced motion:** no following and no tilt. Hover or focus shows the image at a fixed spot beside
the active row (same anchor as keyboard focus), fading in at `dur.fast`; swaps are plain crossfades
at `dur.fast`; no scale.

### Acceptance checks

1. Rows render as links when `getHref` returns a URL, as buttons otherwise; `onSelect` fires. *(unit)*
2. Mouse-entering a row shows a frame with that row's media; the frame is `aria-hidden`. *(unit)*
3. Moving to another row swaps the media inside the same frame (no second frame). *(unit)*
4. Leaving the list hides the frame. *(unit)*
5. Touch pointers and devices without hover never show the frame. *(unit)*
6. Keyboard focus shows the focused row's image anchored beside it; moving focus out hides it. *(unit/e2e)*
7. Pointer movement inside a row causes no React re-renders. *(unit)*
8. Reduced motion: the frame does not follow the pointer (it stays put while the pointer moves). *(e2e)*

## Notes

- Animates `transform` and `opacity`; `filter` (2px blur) only on the outgoing image of a swap.
- Pointer position, smoothing and tilt are motion values; React renders once per row change.
- Proposed token: `tilt.velocity = 1200` (px/s of horizontal pointer speed that reaches
  `gesture.maxTilt`), currently the local `TILT_VELOCITY`. `SWAP_SLIDE` (14% of frame height) is a
  layout distance, local to this component.
