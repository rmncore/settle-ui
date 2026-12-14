# SwipeStack

A stack of cards you sort by flinging them left or right, with undo.

## Spec

**At rest.** Up to three cards are visible: the top card flat, the next two tucked behind it
(scale `1 − 0.05·depth`, lifted 12px per level so their top edges peek out). Below the stack: Pass,
Undo, Keep buttons.

**Dragging.** The top card follows the finger on the x axis 1:1 and tilts with distance (clamped to
`gesture.maxTilt`, pivot below the card so it swings like it's held at the bottom). The card behind
starts rising toward the top position as the drag grows, so the stack "breathes" in response.

**Release.** Velocity decides first: faster than `gesture.flingVelocity` throws the card in that
direction, keeping its speed. Otherwise past `gesture.dismissDistance` of the card's width throws it;
anything less springs back (`spring.soft`). Thrown cards fly off along their path and fade; the stack
steps up (`spring.snappy`).

**Undo.** The last card returns from the side it left, settling with `spring.soft`.

**Empty.** A quiet "That's everything" message with the undo button still available.

**Patterns.** Drag, swipe, fling (§4); choreographed stack step-up. Tokens: `gesture.*`,
`spring.soft`, `spring.snappy`, `dur.fast`, `ease.out`.

### API

```tsx
<SwipeStack
  items={products}
  getKey={(p) => p.id}
  renderCard={(p) => <ProductCard product={p} />}
  getLabel={(p) => p.name}
  onSwipe={(p, direction) => save(p, direction)}
/>
```

| Prop | Type | Notes |
|---|---|---|
| `items` | `T[]` | Cards in order; the first is on top. |
| `getKey` | `(item: T) => string` | Stable key per item. |
| `getLabel` | `(item: T) => string` | Name used in announcements. |
| `renderCard` | `(item: T) => ReactNode` | Card content. The stack draws the card surface. |
| `onSwipe` | `(item: T, direction: "left" \| "right") => void` | After a card is thrown. |
| `onUndo` | `(item: T) => void` | After a card is restored. |
| `index` / `defaultIndex` / `onIndexChange` | `number` | How many cards have been swiped. |
| `labels` | `{ left?: string; right?: string; undo?: string; empty?: ReactNode }` | Button text. Defaults Pass / Keep / Undo. |
| `className`, rest | | Spread on the root. |

### Edge cases

- **Empty list / all swiped:** empty message; Undo restores the last card.
- **One item:** no cards behind; works the same.
- **Vertical scroll on touch:** the card sets `touch-action: pan-y`, so vertical swipes scroll the page.
- **Click after drag:** a drag that moved more than `gesture.clickSlop` swallows the click, so links in
  cards don't fire by accident.
- **Fast repeated input:** throws commit immediately (index advances on release), so rapid flings
  and button mashing never double-count or strand a card.
- **Resize:** distances are measured from the card on release, not cached.
- **SSR:** renders the stack at rest.

### Accessibility

`role="group"` with `aria-roledescription="card stack"` and a label. Real buttons for Pass / Undo /
Keep; Left/Right arrow keys on the focused stack do the same and `z` undoes. A
`role="status"` region announces "Kept Fjord Lamp. 4 left." Only the top card is exposed to assistive
tech; cards behind are `aria-hidden` and `inert`.

**Reduced motion:** no drag, tilt or fly-off. Buttons and keys swap cards with an opacity crossfade at
`dur.fast`; the cards behind are static.

### Acceptance checks

1. Keep / Pass buttons call `onSwipe` with the right item and direction and advance the stack. *(unit)*
2. Undo restores the last card and calls `onUndo`. *(unit)*
3. ArrowLeft / ArrowRight / `z` on the focused stack act like the buttons. *(unit)*
4. Status announces the action and the count left. *(unit)*
5. Only the top card is exposed to assistive tech. *(unit)*
6. Empty state shows after the last card; Undo still works. *(unit)*
7. A fast short fling dismisses; a slow short drag springs back. *(e2e)*
8. Reduced motion: dragging does not move the card. *(e2e)*

## Notes

- Animates `transform` and `opacity` only.
- Drag position, tilt and the card-behind response are motion values; React renders once per swipe.
