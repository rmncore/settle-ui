# MetricsOverview

An analytics overview block: a range switch and a row of stat tiles whose numbers roll and whose
sparklines reshape when the range changes.

## Spec

**At rest.** A card with a title and date line, a `SegmentedControl` for the range (Today / Week /
Month), and 2–4 tiles. Each tile: label, large value (`RollingNumber`, tabular), a change chip
("↑ 12%" in `--su-fg`, "↓ 18%" in `--su-muted`), and a sparkline (1.5px `--su-accent` stroke over a
faint accent area).

**Changing range.** One choreographed change: the segmented surface glides; values roll (only
changed digits move); sparklines morph point-for-point to the new series (`spring.layout`) rather
than redrawing; tiles start `stagger.tight` apart, left to right. Deltas crossfade at `dur.fast`.

**Patterns.** Composition of `SegmentedControl` + `RollingNumber`; morph while visible (§3). Tokens:
`spring.layout`, `stagger.tight`, `dur.fast`, `ease.out`.

### API

```tsx
<MetricsOverview
  title="Overview"
  ranges={[{ value: "week", label: "Week", caption: "Apr 13 – Apr 17" }, …]}
  metrics={[{ id: "commits", label: "Commits", data: { week: { value: 91, delta: 0.12, series: [...] } } }]}
/>
```

| Prop | Type | Notes |
|---|---|---|
| `title` | `ReactNode` | Card title. |
| `ranges` | `{ value: string; label: string; caption?: string }[]` | Range options; `caption` shows under the title. |
| `metrics` | `Metric[]` | `{ id, label, format?: Intl.NumberFormatOptions, invertDelta?: boolean, data: Record<range, { value, delta, series }> }`. `invertDelta` marks metrics where down is good (e.g. review time). |
| `value` / `defaultValue` / `onValueChange` | `string` | Selected range, controlled or not. |
| `locale` | `string` | Default `en-US`. |
| `className`, rest | | Spread on the root `section`. |

### Edge cases

- **Series of different lengths:** resampled to a fixed point count so every morph is point-for-point.
- **Flat series:** drawn as a line through the middle, no division by zero.
- **Missing range data for a metric:** the tile shows "—" and no sparkline.
- **Rapid range changes:** springs and digit rolls retarget; no queued animations.
- **Narrow width:** tiles wrap to two columns, then one.
- **SSR:** renders the selected range's final values.

### Accessibility

`section` labelled by the title. The range switch is a radio group. Each tile is a `figure`-like group
with its label, the final value once (via `RollingNumber`), and a text change ("up 12% from the
previous period"); sparklines are `aria-hidden`. A `role="status"` announces "Showing Week".

**Reduced motion:** sparklines and values switch instantly; the change chip fades at `dur.fast`.

### Acceptance checks

1. Renders a labelled section, a range radio group, and one tile per metric. *(unit)*
2. Changing range updates every tile's accessible value and calls `onValueChange`. *(unit)*
3. Deltas read as "up 12% from the previous period" / "down 18% …". *(unit)*
4. `invertDelta` marks a decrease as favourable (`data-trend="good"`). *(unit)*
5. Missing data renders "—". *(unit)*
6. Sparkline paths have the same command count across ranges (morphable). *(unit)*

## Notes

- Animates `transform`/`opacity` plus the SVG path `d` (sparklines are tiny; a `d` morph is the
  honest way to reshape a line and costs nothing measurable).
