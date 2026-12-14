# Calendar

A month grid with one selection surface that glides between days; months slide in from the direction
you're moving, and ranges preview as you choose the end.

## Spec

**At rest.** Month name with previous/next buttons, weekday initials, and a 6-week grid of 40px day
buttons (days outside the month are blank). Today is accent-coloured and semibold.

**Selecting.** Single mode: an accent disc moves to the picked day (`layoutId`, `spring.snappy`).
Range mode: start and end discs, joined by a 15% accent band. After picking the start, hovering later
days previews the band at 8% with a dashed outline on the provisional end.

**Changing month.** The new month slides `2 × distance.tabSlide` px in from the direction of travel
and fades in (`dur.base`, `ease.out`); the old one leaves the other way (`popLayout`, so the header
never jumps).

**Patterns.** Layout shared elements, content swaps with direction (§4). Tokens: `spring.snappy`,
`distance.tabSlide`, `dur.fast|base`, `exitDur`, `ease.out|standard`.

### API

| Prop | Notes |
|---|---|
| `mode` | `"single"` (default) or `"range"`. |
| `value` / `defaultValue` / `onValueChange` | ISO strings: `[]`, `[day]` or `[start, end]`. |
| `defaultMonth` | `"YYYY-MM"`; pass it for stable SSR (otherwise today's month). |
| `locale`, `weekStartsOn` | Names via `Intl`; week start 0–6. |
| `min`, `max`, `isDateDisabled` | Unavailable days are disabled and struck through. |
| `autoFocus` | Focus the active day on mount (popovers). |
| `className`, rest | On the root `div`. |

`dates.ts` holds the UTC date helpers; dates never shift with the viewer's time zone.

### Edge cases

- **Earlier end in range mode:** restarts the range at that day.
- **Arrowing past the month:** the grid moves to the next month and focus follows.
- **Navigating months with buttons:** the Tab stop becomes the 1st of the shown month.
- **Rapid month changes:** slides retarget; only one month is in the layout.
- **SSR:** "today" is only marked after hydration (no mismatch).

### Accessibility

WAI-ARIA date grid: `role="grid"` labelled by the month (announced politely on change), weekday
column headers with full names, `gridcell` with `aria-selected`, buttons with full-date names and
`aria-current="date"` on today. Roving tabindex. Arrows move by day/week (mirrored in RTL), Home/End
to the week's ends, PageUp/PageDown by month (Shift: year), Enter/Space select.

**Reduced motion:** months crossfade at `dur.fast`; the disc jumps.

### Acceptance checks

1. Labelled grid; full-date names; one Tab stop on the selection. *(unit)*
2. Single click selects. *(unit)*
3. Range: start, end; earlier day restarts. *(unit)*
4. Arrows and PageDown move focus and month. *(unit)*
5. min/max disable days. *(unit)*
6. Prev/next change the month. *(unit)*
