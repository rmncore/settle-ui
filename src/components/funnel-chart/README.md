# Funnel Chart

Stages as centred bars that narrow as people drop off, with the step conversion between each.

## Spec

Widths are relative to the first stage. Bars open from the centre line (`scaleX`) on first view, staggered. The first
stage uses the accent; conversion from the previous stage sits between bars.

**Patterns.** Tokens: `dur.slow|fast`, `stagger.loose|cap`, `opacity.subdued`.

### API

`<FunnelChart title stages={[{ label, value }]} format? />`

### Accessibility

A focusable group (`aria-roledescription="chart"`) named by `title`; arrow keys (Home/End) move the active point and a polite live region reads it; Escape clears. A visually hidden table holds every number.

**Reduced motion:** bars render finished.

### Acceptance checks

1. Widths relative to the top; step conversion in the table. *(unit)*
2. Keyboard reads each stage against the top. *(unit)*
