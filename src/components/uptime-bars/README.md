# UptimeBars

A service's history as a row of thin daily bars. Point at (or arrow through) any day to read it.

## Spec

**At rest.** A name, a status label on the right, then one bar per day (oldest left). Operational
days are a quiet `--su-fg` at low opacity; degraded days are `--su-accent` at half strength;
outages are solid `--su-accent`. One accent, no traffic-light rainbow. Under the bars: the first
date, the overall uptime, and "Today".

**Entering view (once).** Bars grow up from their baseline (`scaleY` from 0.2, origin bottom) with a
`stagger` capped so the last bar starts within ~400ms — a rare, first-look moment.

**Inspecting.** The day under the pointer (or the active day from the keyboard) rises slightly
(`scaleY` to 1.12, `spring.snappy`) and a small label above the row reads "Oct 15 · Degraded ·
99.2%". The label slides to the active bar (`spring.snappy`) rather than blinking between bars.

**Patterns.** Press & hover (§4), choreographed entrance (§3 stagger). Tokens: `spring.snappy`,
`stagger.tight`, `dur.fast`, `ease.out`.

### API

```tsx
<UptimeBars name="Component registry" days={days} />
```

| Prop | Type | Notes |
|---|---|---|
| `name` | `string` | Service name; names the listbox. |
| `days` | `{ date: string; status: "operational" \| "degraded" \| "outage"; uptime: number }[]` | Oldest first. `date` is ISO `YYYY-MM-DD`; `uptime` 0–1. |
| `locale` | `string` | Date/percent formatting. Default `en-US`. |
| `className`, rest | | Spread on the root. |

### Edge cases

- **Empty:** shows "No data yet" in place of bars.
- **One day / many days:** bars share the width (`flex-1`), min 2px; past ~120 days they get thin but
  stay hoverable through the row's full height.
- **Current status:** taken from the last day.
- **Resize:** pure flex layout, no measuring.
- **SSR:** renders bars at full height; the entrance only runs after hydration when in view.

### Accessibility

The row is a `listbox` (one Tab stop) of `option`s with full labels ("Oct 15, 2026: Degraded,
99.2% uptime"). Arrow keys / Home / End move the active day (`aria-activedescendant`); the visible
label follows. The overall status is plain text.

**Reduced motion:** no entrance and no rise; the label fades between days at `dur.fast`.

### Acceptance checks

1. A labelled listbox with one option per day, each fully labelled. *(unit)*
2. Status text reflects the last day; overall uptime is the mean. *(unit)*
3. Arrow keys move `aria-activedescendant`; Home/End jump; the label shows the active day. *(unit)*
4. Empty data shows "No data yet". *(unit)*
5. Hovering a bar shows its label. *(e2e)*
6. Reduced motion: bars are at full height immediately. *(e2e)*

## Notes

- Animates `transform` (scaleY, label x) and `opacity` only.

## Design-system exceptions

- Day bars use a 1.5px radius, below `--su-radius-sm`: they are ~4px wide.
