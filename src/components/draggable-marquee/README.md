# DraggableMarquee

A row of cards that drifts on its own but is yours to move: grab it, drag it, flick it. On release it
carries your momentum and then settles back into its drift. It never snaps.

## Spec

**At rest.** A full-bleed row of items moving at `speed.marquee` px/s, linear, wrapping seamlessly
(modulo one copy's width; enough copies to cover the viewport plus one). Under the row, a small
Pause/Play button sits at the end edge.

**Pressing.** Pressing on the row catches it: the drift stops under your finger or cursor, so a card
you are about to click doesn't slide away.

**Dragging.** After `DRAG_START` (6px) of horizontal movement the row follows the pointer 1:1 (the
pointer is captured, the cursor changes to `grabbing`). Moving vertically first releases it, and
`touch-action: pan-y` leaves vertical page scrolling to the browser. Dragging past either end just
wraps, so no rubber band is needed.

**Release.** Release velocity is measured over the last `VELOCITY_WINDOW` (100ms) of samples. The
row continues at that velocity, which decays exponentially back to the drift velocity with a time
constant of `gesture.momentum`. A fling therefore travels `velocity × gesture.momentum` extra pixels
(the same momentum projection rule as the snapping components) and then hands back to the drift
without a seam. A release after holding still has no velocity and simply eases back into the drift.
The click that ends a drag is swallowed.

**Pause.** Pausing sets the drift target to 0, so the row glides to a stop with the same decay. Play
eases it back up. The loop also freezes offscreen (IntersectionObserver) and in background tabs
(rAF), and the drift holds while keyboard focus is inside the row.

**Patterns.** Constant motion (§4) and drag/fling (§4). Tokens: `speed.marquee`, `gesture.momentum`,
`gesture.clickSlop`, `dur.fast`, `ease.standard` (button colour).

### API

```tsx
<DraggableMarquee aria-label="Reading list">
  <BookCard … /> <BookCard … /> …
</DraggableMarquee>
```

| Prop | Type | Notes |
|---|---|---|
| `children` | `ReactNode` | One set of items. The component repeats it. |
| `speed` | `number` | Drift speed in px/s. Default `speed.marquee`. |
| `direction` | `"left" \| "right"` | Drift direction. Default `left`. |
| `aria-label` | `string` | Names the region. |
| `className`, rest | | Spread on the root `section`. Set `--su-marquee-gap` to change spacing (default 1rem). |

### Edge cases

- **Content narrower than the viewport:** more copies are rendered (measured with ResizeObserver).
- **Resize / font load:** copy width re-measured; position re-wrapped.
- **Empty children:** width 0, so the loop idles and dragging moves nothing.
- **Fast repeated input:** every flick or key press adds to the same velocity. Grabbing mid-fling
  catches the row where it is.
- **Extra touch points / secondary buttons:** ignored. Only the first primary pointer drags.
- **Pointer cancelled** (the browser takes over for a vertical scroll): released with no velocity.
- **Images and links inside cards:** native drag-and-drop is suppressed and the click after a drag
  is swallowed, so cards can be links.
- **Tabbing into a card:** the drift holds and the row glides just far enough to bring the focused
  card fully into view. The viewport uses `overflow-x: clip`, so the browser can't scroll it behind
  the transform.
- **RTL:** `direction` is visual and unaffected by text direction. Arrow keys are visual too.
- **SSR:** first copy at x = 0, readable without JS.

### Accessibility

`section` landmark named by `aria-label`, focusable, with a visually hidden hint linked through
`aria-describedby`. Left/Right arrows glide the row by `KEY_NUDGE` (160px), using the same momentum
as a fling, in the direction a scroll would go (Right shows what's to the right). The first copy is
the real content. Repeats are `aria-hidden` and `inert`, so links inside are tabbed once. The pause
button's name switches between "Pause scrolling content" and "Play scrolling content" (WCAG 2.2.2).

**Reduced motion:** no drift, no drag physics and no pause button. One copy in a native horizontal
scroller (`overflow-x: auto`, focusable) that keyboard, trackpad and touch users scroll themselves.

### Acceptance checks

1. Only the first copy is exposed to assistive tech; repeats are `aria-hidden` and `inert`. *(unit)*
2. The pause button switches its name between Pause and Play. *(unit)*
3. Dragging past 6px moves the track with the pointer; a press without movement does not. *(unit)*
4. The click that ends a drag is swallowed; a plain click still reaches the card. *(unit)*
5. Release velocity decays to the drift velocity, and the extra distance is velocity × `gesture.momentum`. *(unit)*
6. ArrowRight glides the row left by about `KEY_NUDGE` while paused. *(unit + e2e)*
7. No React renders per frame while drifting. *(unit)*
8. Reduced motion: one copy in a native scroller, no track, no pause button. *(unit + e2e)*

## Notes

- Animates `transform` only. Position lives in a motion value updated in `useAnimationFrame` and
  in pointer handlers; velocity lives in a ref. The only React renders are pause/play and resize.
- Local constants (proposed tokens): `DRAG_START = 6` (px before a press becomes a drag),
  `VELOCITY_WINDOW = 100` (ms of samples used for release velocity), `KEY_NUDGE = 160` (px one arrow
  press glides the row), `SETTLE = 0.5` (px/s at which momentum counts as settled).
