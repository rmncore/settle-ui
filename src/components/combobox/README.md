# Combobox

A searchable select: type to filter, arrows to move, Enter to pick. Matches are underlined in place.

## Spec

**At rest.** A 44px text field showing the selected label (or a placeholder).

**Typing.** The list (shared with [Select](../select/README.md)) grows from the field and filters
on each keystroke; the first match becomes active. The matched part of each label is underlined in
the accent colour and set in semibold, without changing the label's position or wrapping. One
highlight glides between results (`spring.snappy`). With no results the list shows `emptyText`.

**Patterns.** Same as Select. Tokens: `scale.enter`, `dur.fast|base`, `exitDur`, `ease.out`, `spring.snappy`.

### API

```tsx
<Combobox aria-label="Country" options={countries} onValueChange={setCountry} />
```

| Prop | Notes |
|---|---|
| `options` | `ListOption[]`. |
| `value` / `defaultValue` / `onValueChange` | Controlled / uncontrolled. |
| `filter` | `(option, query) => boolean`; default case-insensitive substring. |
| `emptyText` | Default "No matches". |
| `rootClassName` | Wrapper width (default 18rem). `className` and rest go on the input. |

### Edge cases

- **Typing then leaving:** the text returns to the selected label (a query never becomes the value).
- **Escape:** first closes and restores; a second Escape clears the text.
- **Many results:** the list scrolls; the active option stays in view.
- **SSR:** renders the field.

### Accessibility

WAI-ARIA combobox with list autocomplete: `role="combobox"`, `aria-autocomplete="list"`,
`aria-expanded`, `aria-controls`, `aria-activedescendant`. A polite status announces the result count.
Focus stays in the input; option clicks don't blur it.

**Reduced motion:** the list fades only; the highlight jumps.

### Acceptance checks

1. Typing filters and underlines the match; the result count is announced. *(unit)*
2. Arrows + Enter pick and show the label; the list closes. *(unit)*
3. Empty state text. *(unit)*
4. Escape restores, second Escape clears. *(unit)*
5. Clicking an option picks it. *(unit)*
