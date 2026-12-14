# Interactive Timeline

A horizontal timeline you can drag and fling. The track snaps the nearest event to the centre with
momentum, and the detail below slides in from the direction you travelled.

## Spec

**At rest.** A track of dates on a hairline, the selected one centred. Its dot is filled with the
accent and slightly larger; dots behind it are accent rings; dots ahead are neutral. An accent line
fills the track from the first event to the selected one. The track fades out at both edges (mask).
Below, the selected event's date, headline and body, centred.

**Dragging.** After `gesture.dragStart` px the track follows the pointer 1:1, with rubber-band
resistance (`gesture.rubberBand`) past the first and last events. On release the position is
projected by velocity (`gesture.momentum`), the nearest event is chosen and the track springs to it
(`spring.snappy`, carrying the release velocity). Vertical page scroll still works (`touch-action: pan-y`).
A drag never counts as a click.

**Changing event** (drag, click, keys). The fill line and dots follow on springs; the detail
crossfades with a short slide toward the direction of travel (`distance.tabSlide`, 2px blur, `dur.base`).

**Patterns.** Drag, fling, snap; rubber band (§4); content slides in the direction of travel.
Tokens: `gesture.*`, `spring.snappy|layout`, `distance.tabSlide|crossfadeBlur`, `dur.base`, `ease.out`.

### API

```tsx
<InteractiveTimeline events={milestones} defaultValue="2024" />
```

| Prop | Type | Notes |
|---|---|---|
| `events` | `TimelineEvent[]` | `{ id, date, title, body? }`, chronological. |
| `value` / `defaultValue` / `onValueChange` | `string` | Selected id; defaults to the last event. |
| `spacing` | `number` | px between events, default 152. |
| `label` | `string` | Default "Timeline". |
| `className`, rest | | Spread on the root `section`. |

### Edge cases

- **One event:** centred, no fill, drag rubber-bands both ways.
- **Many events:** the track is as long as it needs; only the viewport is visible.
- **Resize:** the selected event stays centred (re-placed without animating).
- **Fast repeated keys or flings:** springs retarget from the current position.
- **RTL:** the track is a chronological axis and stays left-to-right (`dir="ltr"`); text follows the page.
- **SSR:** renders the track and the selected detail; centring happens on first measure.

### Accessibility

The dates are a `tablist`; each date is a `tab` with roving `tabIndex`; the detail is the
`tabpanel`. Left/Right step, Home/End jump, focus follows. Targets are ≥ 44px tall.

**Reduced motion:** the track jumps to the selection; dots don't grow; the detail fades at `dur.base`
without sliding. Dragging still works.

### Acceptance checks

1. Defaults to the last event; the selected tab is `aria-selected` and the panel shows it. *(unit)*
2. Arrow keys, Home and End move the selection and focus. *(unit)*
3. Clicking a date selects it and calls `onValueChange`. *(unit)*
4. A mouse drag to the left with release selects a later event. *(e2e)*
5. Only transform/opacity/filter animate on the track and panel. *(e2e)*

## Design-system exceptions

- The `mask-image` linear gradient is an alpha mask, not colour: it fades the track edges to show there is more to drag.
