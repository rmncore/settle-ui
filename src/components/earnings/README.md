# Earnings

An earnings card whose headline answers your hand: scrub the bars and the total rolls to that day.

## Spec

**At rest.** Title and date line, an optional change chip ("↑ 14%"), a large total (`RollingNumber`)
with "Total this week" under it, and one accent bar per day with short day labels.

**Scrubbing.** Moving the pointer across the plot (or arrow keys while it has focus) selects the bar
under it: the headline rolls to that day's amount (only changed digits move), the label swaps to the
full day name in a reserved line, a neutral column highlight glides behind the bar (`spring.snappy`)
and the other bars fade to `opacity.subdued`. Leaving, blurring or Escape rolls back to the total and
fades the highlight out (it doesn't slide home).

**Patterns.** Input-driven (§4 pointer), morph while visible, numbers roll (§4 text). Tokens:
`spring.snappy`, `dur.fast`, `ease.out`, `opacity.subdued`.

### API

| Prop | Type | Notes |
|---|---|---|
| `title` | `ReactNode` | Card title. |
| `caption` | `ReactNode` | Line under the title. |
| `points` | `{ label, description?, value }[]` | One bar per point, oldest first. `description` is the long label. |
| `totalLabel` | `string` | Default "Total". |
| `delta` | `number` | Change vs previous period as a fraction. |
| `currency` / `locale` | `string` | Default `USD` / `en-US`. |
| `className`, rest | | On the root `section`. |

### Edge cases

- **Empty:** a dashed placeholder "No earnings in this period"; no slider.
- **All zeros:** 2px stubs, no division by zero.
- **One point / many points:** bars share the width evenly; the highlight is always one column wide.
- **Fast scrubbing:** the spring and digit rolls retarget; nothing queues.
- **Touch:** `touch-action: pan-y` so a horizontal drag scrubs while vertical scroll still works.
- **RTL:** pointer mapping, arrow keys and highlight direction follow `direction`.
- **SSR:** renders the total; the highlight starts hidden.

### Accessibility

The plot is a `slider` ("Earnings by day") with `aria-valuetext` like "Saturday, Dec 12: $3,415", or
"Total this week: $15,218" at rest. Arrow keys, Home/End, Escape. Bars and labels are `aria-hidden`.

**Reduced motion:** the highlight jumps instead of gliding; digits switch instantly (via
`RollingNumber`); fades stay at `dur.fast`.

### Acceptance checks

1. Renders a labelled region, the total, and one bar per point. *(unit)*
2. Arrow keys / Home select days; the headline and `aria-valuetext` follow; Escape returns to the total. *(unit)*
3. Other bars dim while one is selected. *(unit)*
4. Pointer leave resets to the total. *(unit)*
5. Empty data shows the placeholder. *(unit)*
6. Keyboard-only: Tab reaches the plot and arrows scrub it. *(e2e)*
7. The highlight moves with `transform` only. *(e2e)*

## Design-system exceptions

- Bars use 5px / 2px radii, below `--su-radius-sm`, so a thin bar keeps a flat-ish top instead of becoming a pill.
