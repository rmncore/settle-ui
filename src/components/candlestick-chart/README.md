# Candlestick Chart

Open, high, low and close per period, hand-drawn in SVG.

## Spec

Wicks and bodies with non-scaling strokes. Rising candles are hollow, falling ones solid: direction never depends on
colour. The series sweeps in with a `clip-path` on first view; the active period gets a soft column band and an OHLC
readout above the plot.

**Patterns.** Tokens: `dur.scene`, `ease.inOut`.

### API

`<CandlestickChart title data={[{ label, open, high, low, close }]} format? height? />`

### Accessibility

A focusable group (`aria-roledescription="chart"`) named by `title`; arrow keys (Home/End) move the active point and a polite live region reads it; Escape clears. A visually hidden table holds every number.

**Reduced motion:** no sweep.

### Acceptance checks

1. Up/down by shape; OHLC table. *(unit)*
2. Keyboard announces period and direction. *(unit)*
