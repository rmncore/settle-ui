# Donut Chart

A ring that draws itself around in order on first view.

## Spec

Each slice is a dashed circle stroke (real circumference units) that draws from 0 to its share, staggered, over
`dur.slow`. The active slice eases outward by `distance.nudge` on `spring.snappy` while others dim; the centre
crossfades (2px blur) from the total to the slice's share. Small gaps separate slices. Colours: the accent, then the
foreground at falling strengths; the legend repeats labels so colour isn't the only cue.

**Patterns.** Tokens: `dur.slow|fast`, `spring.snappy`, `distance.nudge|crossfadeBlur`, `stagger.loose|cap`, `opacity.subdued`.

### API

`<DonutChart title data={[{ label, value }]} totalLabel? format? size? />`

### Accessibility

A focusable group (`aria-roledescription="chart"`) named by `title`; arrow keys (Home/End) move the active point and a polite live region reads it; Escape clears. A visually hidden table holds every number.

**Reduced motion:** drawn at once; no outward nudge.

### Acceptance checks

1. A slice per datum; share table. *(unit)*
2. Keyboard reads value and share. *(unit)*
