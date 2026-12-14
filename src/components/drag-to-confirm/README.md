# Drag to Confirm

Slide the handle to the end to confirm a high-stakes action, such as a payment or a deletion.

## Spec

**At rest.** A 56px pill track (8% `--su-fg`) with a 48px `--su-surface` handle at the start and the
label centred.

**Dragging.** After `gesture.dragStart` px the handle follows the pointer 1:1, with
`gesture.rubberBand` resistance past either end. An ink fill follows behind it (`clip-path: inset()`),
and the label fades as the handle covers it.

**Release.** Velocity first: a fling toward the end (`gesture.flingVelocity`) confirms once the
handle is past halfway, so a twitch near the start can't confirm. Otherwise it confirms only past
`gesture.confirmAt` of the track; anything less springs back (`spring.snappy`). On confirm the
handle shows a tick and `confirmedLabel` fades in over the fill; it resets after `resetAfter`.

**Patterns.** Drag/fling with rubber band (§4), asymmetric timing. Tokens: `gesture.*`, `spring.snappy`,
`dur.fast|base`, `exitDur`, `ease.out`.

### API

```tsx
<DragToConfirm label="Slide to pay $1,099" onConfirm={pay} confirmedLabel="Paid" />
```

| Prop | Notes |
|---|---|
| `onConfirm` | Called once per confirm. |
| `label` | Track text and the handle's accessible name. |
| `confirmedLabel` | Default "Confirmed". |
| `resetAfter` | ms; `null` stays confirmed. Default 2000. |
| `disabled`, `className`, rest | Rest on the track `div`. |

### Edge cases

- **Resize mid-way:** travel is re-measured and the handle keeps its proportion.
- **Focus leaves mid-way (keyboard):** springs back.
- **Repeated confirms:** ignored until reset.
- **RTL:** the track runs right-to-left (the handle layer is mirrored).
- **SSR:** renders at rest.

### Accessibility

The handle is a `slider` (0–100) named by `label`. Arrows move it by 10%, Home/Escape return to 0,
End jumps to the end, and reaching the end confirms. `aria-valuetext` reads "Confirmed" afterwards.
48px handle.

**Reduced motion:** the handle jumps instead of springing; dragging still works (it's the input
itself) and the fill follows it 1:1.

### Acceptance checks

1. A named slider at 0. *(unit)*
2. Arrows step by 10%; End confirms exactly once. *(unit)*
3. Escape returns to 0. *(unit)*
4. A short drag doesn't confirm. *(unit)*
5. Disabled: not focusable, keys ignored. *(unit)*
6. A full drag to the end confirms; release at 60% springs back. *(e2e)*
