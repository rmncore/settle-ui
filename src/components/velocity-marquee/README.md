# VelocityMarquee

A continuous row that drifts at reading speed and leans into your scrolling: scroll down and it
speeds up, scroll up and it slows, stops and runs backwards — then eases back to its drift.

## Spec

**At rest.** A full-bleed row of items moving at `speed.marquee` px/s, linear, wrapping seamlessly
(modulo of one copy's width; enough copies to cover the viewport plus one).

**Scrolling.** Page scroll velocity → spring (`spring.soft`) → multiplier
`1 + clamp(v × speed.marqueeVelocityGain, ±speed.marqueeMaxBoost)`. Because the multiplier passes
smoothly through zero, reversing is continuous — no direction snap.

**Pause.** A small Pause/Play button (WCAG 2.2.2). The loop also stops off-screen
(IntersectionObserver) and in background tabs (rAF), and optionally on hover.

**Patterns.** Constant motion (§4) + scroll-velocity (§4). Tokens: `speed.*`, `spring.soft`.

### API

```tsx
<VelocityMarquee aria-label="Press">
  <Logo name="Northwind" /> <Logo name="Halden" /> …
</VelocityMarquee>
```

| Prop | Type | Notes |
|---|---|---|
| `children` | `ReactNode` | One set of items. The component repeats it. |
| `speed` | `number` | Base px/s. Default `speed.marquee`. |
| `direction` | `"left" \| "right"` | Drift direction. Default `left`. |
| `reactToScroll` | `boolean` | Scroll velocity changes speed. Default `true`. |
| `pauseOnHover` | `boolean` | Default `false`. |
| `aria-label` | `string` | Names the region. |
| `className`, rest | | Spread on the root `section`. Set `--su-marquee-gap` to change spacing (default 3rem). |

### Edge cases

- **Content narrower than the viewport:** more copies are rendered (measured with ResizeObserver).
- **Resize / font load:** copy width re-measured; position re-wrapped, no jump larger than the wrap.
- **Empty children:** renders nothing moving (width 0 → loop idles).
- **RTL:** `direction` is visual; unaffected by text direction.
- **SSR:** first copy at x = 0, readable without JS.

### Accessibility

`section` landmark named by `aria-label`. The first copy is the real content; repeats are
`aria-hidden` and `inert` so links inside aren't tabbed three times. The pause button's name
changes between "Pause scrolling content" and "Play scrolling content".

**Reduced motion:** no loop; one copy, wrapped and centred, fully readable; no pause button.

### Acceptance checks

1. Only the first copy is exposed to assistive tech; repeats are `aria-hidden` and `inert`. *(unit)*
2. The pause button switches its name between Pause and Play. *(unit)*
3. Reduced motion: a single copy, no pause button. *(unit)*
4. The track moves over time and stops when paused. *(e2e)*
5. Scrolling the page changes the track's speed. *(e2e)*
6. No React renders per frame while running. *(unit)*

## Notes

- Animates `transform` only. Per-frame position lives in a motion value updated in
  `useAnimationFrame`.
