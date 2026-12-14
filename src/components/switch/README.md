# Switch

An on/off switch whose thumb springs across and stretches with its own speed. It can be dragged.

## Spec

**At rest.** A 52×32 pill track: off is a soft `--su-fg` tint, on is `--su-accent`. A 24px
`--su-surface` thumb with `--su-shadow-sm` sits at the start (off) or end (on).

**On change.** The thumb travels with `spring.snappy`; the track colour crosses over at `dur.fast` /
`ease.standard`. The thumb's `scaleX` is driven by its own velocity (`stretch.velocity` reaches
`stretch.max`), so it elongates mid-flight and is round again when it lands. Nothing is timed;
interrupting mid-travel retargets from where the thumb is.

**Drag.** After `gesture.dragStart` px the thumb follows the pointer, with `gesture.rubberBand`
resistance past either end. Release decides by velocity first (`gesture.flingVelocity` over the last
`gesture.velocityWindow` ms), then by which half the thumb is in. The click that ends a drag is ignored.

**Patterns.** Drag/fling (§4), toggle spring (§3). Tokens: `spring.snappy`, `stretch.*`, `gesture.*`,
`dur.fast`, `ease.standard`.

### API

```tsx
<label className="flex items-center gap-3">
  <Switch defaultChecked onCheckedChange={setWifi} /> Wi-Fi
</label>
```

| Prop | Type | Notes |
|---|---|---|
| `checked` / `defaultChecked` | `boolean` | Controlled / uncontrolled. |
| `onCheckedChange` | `(checked: boolean) => void` | Fires for click, key and drag. |
| `disabled` | `boolean` | |
| `className`, rest | | On the `button`. Name it with a wrapping `<label>`, `aria-label` or `aria-labelledby`. |

### Edge cases

- **Rapid clicks:** each click retargets the spring; the final state always matches `aria-checked`.
- **Drag released in place / cancelled:** springs back to the current state.
- **Controlled without updates:** the thumb returns to the controlled state after a drag.
- **RTL:** the thumb's box is mirrored, so "on" is on the inline-end side and dragging follows the pointer.
- **SSR:** first render has the thumb at its final position (motion value initialised from state).
- **Vertical scrolling on touch:** `touch-action: pan-y` keeps page scroll working over the switch.

### Accessibility

`role="switch"` on a native button with `aria-checked`; Space and Enter toggle. `:focus-visible` ring.
32px track with a 44px hit area.

**Reduced motion:** the thumb jumps to its end (no travel, no stretch), dragging is off, the track
colour still crosses over at `dur.fast`.

### Acceptance checks

1. `role="switch"` and `aria-checked` reflect state. *(unit)*
2. Click, Space and Enter toggle and call `onCheckedChange` once each. *(unit)*
3. Controlled without a new value: state doesn't change. *(unit)*
4. Dragging past halfway turns it on; the click ending the drag doesn't toggle it back. *(unit)*
5. A short drag released below halfway leaves it off. *(unit)*
6. Reduced motion: the thumb is at its end immediately after a click. *(e2e)*
7. Keyboard walkthrough with visible focus ring. *(e2e)*

## Notes

Only `transform` animates on the thumb (x and scaleX motion values); colour on the track. No React
renders during drag.
