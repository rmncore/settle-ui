# Area Chart

A line with a soft fill that sweeps in, with a crosshair that glides between points.

## Spec

SVG with `vector-effect: non-scaling-stroke` so the line stays 2px at any size. First view: a `clip-path` sweep left
to right over `dur.scene` / `ease.inOut`. The crosshair, dot and label sit on full-size layers translated by a
percentage (transform only) through `useSpring(follow.snappy)`; first contact jumps instead of sliding in. New data
with the same number of points morphs the path on `spring.layout`.

**Patterns.** Tokens: `dur.scene`, `ease.inOut`, `follow.snappy`, `spring.layout`.

### API

`<AreaChart title data={[{ label, value }]} format? height? />`

### Accessibility

A focusable group (`aria-roledescription="chart"`) named by `title`; arrow keys (Home/End) move the active point and a polite live region reads it; Escape clears. A visually hidden table holds every number.

**Reduced motion:** no sweep, no spring, no morph.

### Acceptance checks

1. One path vertex per point; data table. *(unit)*
2. Keyboard moves the crosshair and announces; Escape clears. *(unit)*
