# Schedule Planner

A week planner where events are picked up and dropped into new slots. The block follows your hand
1:1, a dashed outline shows where it will land, and on release it springs into that slot carrying
your momentum. The bottom edge stretches the duration. Arrow keys do all of it too.

## Spec

**At rest.** Day columns under short headings, an hour gutter on the start side, hairlines every
hour. Events are small cards: title, and time range when there is room (≥ 45 minutes). One event can
use the accent (`tone="accent"`); the rest stay neutral.

**Moving.** After `gesture.dragStart` px the block lifts (shadow `md`, above the others) and follows
the pointer exactly. A dashed accent outline shows the snapped slot (`step` minutes, nearest day) and
the block's time label reads the landing time. Both update only when the slot changes, never per
frame. On release the block is re-based onto its new slot without moving on screen and springs the
rest of the way (`spring.snappy`, carrying release velocity). Dropped where it started, it springs
back.

**Resizing.** Dragging the bottom 8px changes the end in `step` increments (min one step); the
outline and label follow. Height snaps per step: direct manipulation, not an animation.

**Keyboard.** Arrows move by one step or one day; Shift+Up/Down shortens or extends. The block glides
to the new slot through the same re-base-and-spring path.

**Patterns.** Drag with capture, ~6px start threshold, release velocity, snap (§4). Tokens:
`gesture.dragStart`, `spring.snappy`.

### API

```tsx
<SchedulePlanner days={["Mon 14", "Tue 15", "Wed 16"]} defaultValue={events} onValueChange={save} />
```

| Prop | Type | Notes |
|---|---|---|
| `days` | `string[]` | Column headings. |
| `value` / `defaultValue` / `onValueChange` | `ScheduleEvent[]` | `{ id, title, day, start, end, tone? }`, minutes after midnight. |
| `startHour` / `endHour` / `step` / `hourHeight` | `number` | Defaults 8, 18, 15, 56. |
| `label` | `string` | Default "Schedule". |
| `className`, rest | | Spread on the root `section`. |

### Edge cases

- **Edges of the grid:** moves clamp so the whole event stays between `startHour` and `endHour` and
  inside the first and last day.
- **Overlaps:** allowed; later events draw on top. (No side-by-side packing: out of scope.)
- **Very short events:** title only.
- **Rapid key presses:** each re-base retargets the running spring; nothing jumps.
- **Resize of the page:** column width re-measures; blocks are positioned in %, so they stay put.
- **RTL:** columns run from the right; drag direction is mirrored.
- **SSR:** renders every block in its slot.

### Accessibility

`section` named "Schedule". Each event is a focusable `role="button"` named "Design review, Tue 15,
10:30 to 11:30"; the grid describes the keyboard controls. A status region announces every committed
move ("Moved Design review, Wed 16, 11:00 to 12:00").

**Reduced motion:** blocks still follow the pointer (it is your hand) but drop into place instantly;
keyboard moves jump.

### Acceptance checks

1. Events render in their day column at their time, named with day and times. *(unit)*
2. ArrowDown moves by one step and announces it; ArrowRight moves a day. *(unit)*
3. Shift+ArrowDown extends the end; Shift+ArrowUp never goes below one step. *(unit)*
4. Moves clamp at the grid's edges. *(unit)*
5. A mouse drag moves an event to a new slot and calls `onValueChange`. *(e2e)*
6. During a drag only `transform` changes on the block. *(e2e)*

## Design-system exceptions

- The `linear-gradient` background draws the hour grid lines in `--su-border`; it is a ruling, not a decorative gradient.
