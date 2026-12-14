# Bar Chart

Columns that rise from the baseline the first time they scroll into view.

## Spec

HTML bars (crisp text, no SVG scaling) sized against a `niceMax` axis. On first view (`useInView`, once) each column
grows with `scaleY` from the baseline over `dur.slow` / `ease.out`, staggered (capped at `stagger.cap`). The
active column stays solid while the rest drop to `opacity.subdued`, and its value appears above it.

**Patterns.** Scroll-triggered reveal, used once per chart (§4). Tokens: `dur.slow|fast`, `ease.out|standard`, `stagger.base|cap`, `opacity.subdued`.

### API

`<BarChart title data={[{ label, value }]} format? height? />`

### Accessibility

A focusable group (`aria-roledescription="chart"`) named by `title`; arrow keys (Home/End) move the active point and a polite live region reads it; Escape clears. A visually hidden table holds every number.

**Reduced motion:** no growth; bars render finished.

### Acceptance checks

1. Labelled group and data table. *(unit)*
2. Arrow keys read values; Home/End jump. *(unit)*
3. Heights use the nice axis max. *(unit)*
