# Select

A select whose list grows out of the trigger, with one highlight that glides between options.

## Spec

**At rest.** A 44px field (`--su-surface`, hairline, `--su-radius-md`) showing the selection or a
muted placeholder, and a chevron.

**Open.** The list grows from the trigger's top edge: `scale.enter` → 1, 4px drop and fade over
`dur.base` / `ease.out`; closes in `exitDur`. The active option's surface is one shared element
(`layoutId`, `spring.snappy`) that follows the pointer or arrow keys. The chevron turns on the same
spring. The selected option carries an accent tick.

**Patterns.** Popovers grow from their trigger; layout shared elements (§4). Frequent-use, so short.
Tokens: `scale.enter`, `dur.fast|base`, `exitDur`, `ease.out`, `spring.snappy`.

### API

```tsx
<Select aria-label="Pickup store" options={stores} defaultValue="sf" onValueChange={setStore} />
```

| Prop | Notes |
|---|---|
| `options` | `{ value, label, hint?, disabled? }[]` (exported as `ListOption`). |
| `value` / `defaultValue` / `onValueChange` | Controlled / uncontrolled. |
| `placeholder`, `disabled` | |
| `aria-label` / `aria-labelledby` | Required name. |
| `className`, rest | On the wrapper `div` (sets width; default 16rem). |

### Edge cases

- **Long lists:** scroll inside (max 16rem); the active option is kept in view.
- **Disabled options:** shown dimmed, skipped by arrows and typeahead.
- **Below the fold / clipping parents:** the list opens downward inside the wrapper; it isn't portalled.
- **Rapid opening/closing:** the popover retargets from its current frame.
- **SSR:** renders the closed trigger.

### Accessibility

WAI-ARIA select-only combobox: the button has `role="combobox"`, `aria-expanded`, `aria-controls`
and `aria-activedescendant`; focus never moves into the list. ArrowDown/Up/Enter/Space open;
arrows, Home/End move; Enter/Space pick; Escape and Tab close; typing jumps by label (also when closed).
Outside presses close it.

**Reduced motion:** the list fades at `dur.fast` without scaling; the highlight and chevron jump.

### Acceptance checks

1. Closed at first with the placeholder; no listbox in the DOM. *(unit)*
2. Clicking an option selects, closes and keeps focus on the trigger. *(unit)*
3. Arrow keys skip disabled; End/Enter pick. *(unit)*
4. Escape closes without changing the value. *(unit)*
5. Typeahead selects while closed and cycles. *(unit)*
6. Outside press closes; the selected option has `aria-selected`. *(unit)*
7. Reduced motion: the open list has no transform. *(e2e)*
