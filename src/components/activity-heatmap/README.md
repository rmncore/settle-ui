# Activity Heatmap

A run of days as a grid of weeks; cells fade in column by column on first view.

## Spec

Columns are weeks starting Sunday; intensity levels 0–4 scale to the busiest day and mix the accent into the
hairline colour. The reveal is a CSS opacity transition with per-column delay (capped at `stagger.cap` in total),
so hundreds of cells cost nothing per frame. Month labels sit over the first week of each month.

**Patterns.** Tokens: `dur.slow`, `ease.out`, `stagger.tight|cap`.

### API

`<ActivityHeatmap title days={[{ date: "2026-03-01", count }]} noun? />`

### Accessibility

A focusable group named with the total; Left/Right move by week, Up/Down by day; the readout below is a polite live
region. Cells are decorative. Legend shows the scale.
**Reduced motion:** no fade-in.

### Acceptance checks

1. Levels scale to the max. *(unit)*
2. Total in the name; keyboard reads days. *(unit)*

## Design-system exceptions

- Cells use a 3px radius, below `--su-radius-sm`: at ~12px a token radius would make them circles. Cell tints are `color-mix` of `--su-accent`, so the scale stays one hue.
