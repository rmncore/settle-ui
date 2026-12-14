# TrafficCard

Where visitors came from: one stacked bar and a list of sources, with a range switch.

## Spec

**At rest.** Title, total visits (`RollingNumber`), a caption for the range, a `SegmentedControl`
(7D / 30D / 90D), a 12px stacked bar, and one row per source: dot, name, visits, share.

**Changing range.** Segments slide and stretch to their new place (`translateX` + `scaleX` from the
start edge, `spring.layout`, `stagger.tight` between segments); 2px gaps travel with them. All numbers
roll. **Hover** (fine pointers only) a row or segment: the others fade (`opacity.subdued` for
segments, `opacity.recent` for rows) at `dur.fast`.

**One accent.** Segments use the accent at stepped strengths (100/70/46/28/16%) rather than a palette.

### API

| Prop | Type | Notes |
|---|---|---|
| `title` | `ReactNode` | |
| `sources` | `{ id, label }[]` | Stack order. Up to five read well. |
| `ranges` | `{ value, label, caption?, visits: Record<id, number> }[]` | Range options and data. |
| `value` / `defaultValue` / `onValueChange` | `string` | Selected range. |
| `locale` | `string` | Default `en-US`. |

`shares(sources, visits)` is exported for tests and custom layouts.

### Edge cases

- **Missing or negative visits:** counted as 0. **All zero:** empty bar, "No visits in this range."
- **One range:** the switch is hidden.
- **Rapid switching:** springs retarget mid-flight.
- **RTL:** segments grow from the right.

### Accessibility

`section` labelled by the title; the bar is `aria-hidden` (the list carries every number); a
`role="status"` announces "Showing 30D". **Reduced motion:** segments and numbers switch instantly.

### Acceptance checks

1. Renders total, rows and a radio group. *(unit)*
2. Range change updates numbers, announces and calls `onValueChange`. *(unit)*
3. Segments are placed with transforms only (no width/left). *(unit, e2e)*
4. Empty range shows the empty state. *(unit)*
5. `shares` returns offsets/shares that sum correctly and tolerates zeros. *(unit)*
