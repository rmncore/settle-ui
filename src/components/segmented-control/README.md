# SegmentedControl

A row of mutually exclusive options with a single surface that slides to the chosen one.

## Spec

**At rest.** A pill-shaped track (`--su-border` tint on `--su-bg`) holding 2–5 labels. The selected label
sits on a raised surface (`--su-surface`, `--su-shadow-sm`) and reads in `--su-fg`; the others are
`--su-muted`.

**On change.** The surface glides from the old option to the new one (`layoutId`, `spring.snappy`).
Label colours cross over at `dur.fast` / `ease.standard`. Pressing an option scales it to
`scale.press` for `dur.instant`. Nothing else moves.

**Patterns.** Layout and shared elements (§4), press (§4). Tokens: `spring.snappy`, `dur.fast`,
`dur.instant`, `ease.standard`, `ease.out`, `scale.press`.

### API

```tsx
<SegmentedControl.Root aria-label="Billing period" defaultValue="monthly" onValueChange={setPeriod}>
  <SegmentedControl.Item value="monthly">Monthly</SegmentedControl.Item>
  <SegmentedControl.Item value="yearly">Yearly</SegmentedControl.Item>
</SegmentedControl.Root>
```

| Prop (Root) | Type | Notes |
|---|---|---|
| `value` | `string` | Controlled value. |
| `defaultValue` | `string` | Uncontrolled initial value. |
| `onValueChange` | `(value: string) => void` | Fires on every user change. |
| `aria-label` / `aria-labelledby` | `string` | Required for a radiogroup. |
| `className`, rest | | Spread on the root `div`. |

| Prop (Item) | Type | Notes |
|---|---|---|
| `value` | `string` | Unique within the root. |
| `disabled` | `boolean` | Skipped by arrow keys, not clickable. |
| `className`, rest | | Spread on the `button`. |

### Edge cases

- **No value / unknown value:** no surface shows; the first enabled item is the Tab stop.
- **One item:** works; arrows are no-ops.
- **Many items / long text:** items size to their labels and share any extra width (`flex-auto`;
  a zero flex-basis would split the intrinsic width equally and clip the longest label). Text only
  truncates when the root is narrower than its content. The surface follows the item's real box, so
  unequal widths are fine.
- **Resize:** the surface lives inside the selected item, so it is always correctly sized; layout
  animation only runs when the selection changes.
- **Fast repeated input:** layout animations retarget from the current position; no queueing.
- **RTL:** Left/Right arrows follow visual direction (read from computed `direction`).
- **SSR:** first render already shows the surface under the selected item.

### Accessibility

`role="radiogroup"` with `role="radio"` buttons and `aria-checked`. Roving tabindex: one Tab stop
(the selected item). Arrow keys move and select (wrapping, skipping disabled), Home/End jump to the
ends. Visible `:focus-visible` ring. Items are ≥ 44px tall.

**Reduced motion:** the surface jumps to the new option without travel; label colours still cross
over at `dur.fast`. No press scale.

### Acceptance checks

1. Renders a radiogroup whose selected radio has `aria-checked="true"` and is the only `tabIndex=0`. *(unit)*
2. Clicking an item selects it and calls `onValueChange` once; clicking the selected one does not. *(unit)*
3. Controlled: without a new `value` prop, clicks do not change the selection. *(unit)*
4. ArrowRight/ArrowLeft move focus + selection, wrap, and skip disabled; Home/End jump. *(unit)*
5. In `dir="rtl"`, ArrowLeft moves to the next item. *(unit)*
6. Exactly one selection surface exists at any time, including after rapid changes. *(unit)*
7. Keyboard-only: Tab lands on the selected item, arrows change it, focus ring visible. *(e2e)*
8. Reduced motion: surface is at its final position immediately after a change. *(e2e)*

## Notes

- Only `transform` animates on the surface (layout animations are transform-based). Colour on labels.
- Perf: no per-frame React renders; a change is one React render, the slide runs in motion values.
