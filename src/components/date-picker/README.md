# Date Picker

A date field whose [Calendar](../calendar/README.md) grows out of it.

## Spec

**At rest.** A label and a 44px field showing the date (or range, via `Intl.DateTimeFormat.formatRange`)
or a muted placeholder, with a calendar icon.

**Open.** A `--su-surface` popover grows from the field's start corner (`scale.enter`, 4px drop,
fade; `dur.base` / `ease.out`, closing in `exitDur`). Focus lands on the selected day (or the 1st).
Picking a day, or the end of a range, closes it and returns focus to the field.

**Patterns.** Popovers grow from their trigger (§4). Tokens: `scale.enter`, `dur.fast|base`, `exitDur`, `ease.out`.

### API

```tsx
<DatePicker label="Delivery date" min="2026-12-15" onValueChange={setDate} />
<DatePicker label="Stay" mode="range" />
```

Props: `label`, `placeholder`, `value` / `defaultValue` / `onValueChange` (ISO arrays), plus Calendar's
`mode`, `locale`, `weekStartsOn`, `min`, `max`, `isDateDisabled`, `defaultMonth`. Rest on the wrapper.

### Edge cases

- **Range half-picked then closed:** the start is kept; reopening continues from it.
- **Narrow screens:** the popover is 20rem wide and opens downward; it isn't portalled.
- **SSR:** renders the closed field.

### Accessibility

The field is a button with `aria-haspopup="dialog"` and `aria-expanded`, named by the label and the
current value. The popover is a non-modal `dialog` named by the label. Escape and outside presses
close it; focus returns to the field after a pick or Escape.

**Reduced motion:** the popover fades only.

### Acceptance checks

1. Placeholder; opening focuses a day inside a named dialog. *(unit)*
2. Picking closes, formats and returns focus. *(unit)*
3. Range stays open until the end is picked. *(unit)*
4. Escape closes and returns focus. *(unit)*
