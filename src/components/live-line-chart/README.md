# Live Line Chart

A line that streams in from the right at a steady, linear pace.

## Spec

Holds `points + 1` values; the extra one is drawn one slot off-screen, and the line group translates one slot left,
linearly, over each tick (`cycle.liveTick`). On the next tick it resets and shifts the data, so motion never jumps.
The value range is fixed (`min`/`max`) so the line never rescales under the reader. Pauses offscreen, in hidden
tabs and on request.

**Patterns.** Constant motion: linear, pausable, pauses offscreen (§4, §6). Tokens: `cycle.liveTick`.

### API

`<LiveLineChart title next={() => value} initial? points={40} min max unit? interval? />`

### Accessibility

`role="img"` labelled with the current value (not announced every tick). Pause/Resume button (WCAG 2.2.2).
**Reduced motion:** starts paused.

### Acceptance checks

1. A point per tick; Pause stops it. *(unit)*
2. Starts paused under reduced motion. *(unit)*
