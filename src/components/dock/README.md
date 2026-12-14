# Dock

A row of app-style shortcuts that magnify like a lens under the pointer.

## Spec

**At rest.** A pill bar (`--su-surface`, 1px `--su-border` edge) holding square icon tiles of `size`
px with even gaps. The bar is opaque: its edge is drawn by two clipped layers, which a translucent
fill would reveal.

**Pointer over the dock.** Tiles near the pointer scale up from their bottom edge (peak
`magnify.scale`, cosine falloff over `magnify.radius` tile widths). Neighbours slide apart by exactly
the extra width so nothing overlaps, and the bar's background widens by the same amount around its
centre. The pointer position is smoothed through a spring (`spring.snappy`), and the magnification
strength eases in/out (`spring.soft`) on enter and leave, so entering from the side never snaps.

**Label.** On hover or keyboard focus a small label fades in above the tile (`dur.fast`,
`ease.out`, 4px rise).

**Patterns.** Pointer-following via `useSpring` (§4); size change via `clip-path: inset(… round r)`
on the background instead of width (§4). Tokens: `magnify.*`, `spring.snappy`, `spring.soft`,
`dur.fast`, `ease.out`, `scale.press`.

### API

```tsx
<Dock.Root aria-label="Apps">
  <Dock.Item label="Mail" href="/mail"><MailIcon /></Dock.Item>
  <Dock.Item label="Notes" onClick={openNotes}><NotesIcon /></Dock.Item>
</Dock.Root>
```

| Prop (Root) | Type | Notes |
|---|---|---|
| `size` | `number` | Tile size in px at rest. Default `48`. |
| `aria-label` | `string` | Names the `nav` landmark. |
| `className`, rest | | Spread on the `nav`. |

| Prop (Item) | Type | Notes |
|---|---|---|
| `label` | `string` | Visible tooltip and accessible name. |
| `href` | `string` | Renders a link; otherwise a button. |
| `active` | `boolean` | Shows a small dot under the tile and sets `aria-current="page"` for links. |
| `className`, rest | | Spread on the link/button. |

### Edge cases

- **Pointer enters from the side:** springs start from the entry point (`jump`), strength eases in.
- **One item / many items:** works with one. It never wraps; past ~12 items it outgrows small
  screens, so keep docks short (that is what a dock is for).
- **Resize / font change:** rest positions are re-measured with `ResizeObserver`.
- **Touch / no hover:** no magnification; tiles just press.
- **RTL:** offsets are computed from measured positions, so order follows the DOM visually.
- **SSR:** renders tiles at rest.

### Accessibility

`nav` landmark containing a list. Every tile is a real link or button named by `label`; the icon is
`aria-hidden`. Keyboard focus magnifies the focused tile the same way the pointer does and shows its
label. 44px minimum targets (default 48px tiles).

**Reduced motion:** no magnification or slide; labels fade at `dur.fast`; no press scale.

### Acceptance checks

1. Renders a named `nav` with one link/button per item, each named by its label. *(unit)*
2. `active` link gets `aria-current="page"`. *(unit)*
3. Hovering/focusing a tile shows its label; leaving hides it. *(unit/e2e)*
4. Pointer over a tile scales it most; neighbours less; far tiles 1. *(e2e)*
5. Neighbours never overlap while magnified (adjacent rects don't intersect). *(e2e)*
6. Pointer movement causes no React re-renders. *(unit)*
7. Reduced motion: tiles stay at scale 1 under the pointer. *(e2e)*

## Notes

- Animates `transform` (tiles) and `clip-path` (background width; avoids distorting the rounded
  ends). Clip-path also clips shadows, so the bar relies on its hairline edge rather than a shadow.
- One spring for pointer x, one for strength; every tile's scale/offset is derived from those two in
  a single pass — no per-frame React renders.
