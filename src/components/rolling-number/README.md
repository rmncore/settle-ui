# RollingNumber

A formatted number whose digits roll vertically to their new value. Only the digits that change move.

## Spec

**At rest.** Plain text in the surrounding type, with tabular figures so widths never wobble.

**On change.** Each digit is a column holding 0–9; it slides to its new digit with `spring.snappy`
(roll up when the digit grows, down when it shrinks — it is a strip, so direction is physical).
Unchanged digits do not move. Digits that appear (e.g. 999 → 1,000) fade and rise in from below;
digits that leave fade out; surrounding columns slide to their new positions (`layout="position"`,
`spring.snappy`). Symbols and separators (`$`, `,`, `.`, `%`) are static glyphs that slide with layout.

**Patterns.** Text — numbers (§4); layout (§4). Tokens: `spring.snappy`, `dur.fast`, `ease.out`.

### API

```tsx
<RollingNumber value={price} format={{ style: "currency", currency: "USD" }} />
```

| Prop | Type | Notes |
|---|---|---|
| `value` | `number` | The number to show. |
| `format` | `Intl.NumberFormatOptions` | Passed to `Intl.NumberFormat`. Default: plain grouping. |
| `locale` | `string` | Locale for formatting. Default: the runtime's. Pass one for SSR-stable output. |
| `className`, rest | | Spread on the root `span`. |

### Edge cases

- **Digit count changes:** columns are keyed by place from the right, so `9 → 10` keeps the units
  column and adds a tens column; nothing remounts unnecessarily.
- **Negative / sign changes, currencies, percent, compact (`1.2K`):** every non-digit part is a static
  glyph keyed by type and position.
- **Non-Latin numerals** (e.g. `ar-EG`): digits outside 0–9 render as static glyphs (crossfade
  under reduced-motion rules) rather than rolling with the wrong strip.
- **Fast repeated input:** each column's spring retargets from its current position.
- **Line height / font size:** the strip is sized in `lh`, so it follows the parent's type.
- **SSR:** first render shows the final digits, no animation (`initial={false}`).

### Accessibility

The visual digits are `aria-hidden`; a visually-hidden span holds the formatted value once, so
screen readers read "$1,299.00", never individual digits or frames. Add `aria-live="polite"` through
props when the change should be announced.

**Reduced motion:** no roll and no layout slide; the new value crossfades in at `dur.fast`.

### Acceptance checks

1. The accessible text equals `Intl.NumberFormat(locale, format).format(value)`. *(unit)*
2. The visual layer is `aria-hidden` and uses tabular figures. *(unit)*
3. On a change, unchanged digit columns keep the same DOM node. *(unit)*
4. `999 → 1000` adds one column; the existing units column node is preserved. *(unit)*
5. Each column's target position matches its digit. *(unit)*
6. Reduced motion renders plain text with no digit strips. *(unit)*
7. Rapid changes leave the final value correct, with no stranded exiting columns. *(e2e)*

## Notes

- Animates `transform` (roll, layout) and `opacity` (enter/exit) only.
- Perf: one React render per value change; the roll runs in motion values.
