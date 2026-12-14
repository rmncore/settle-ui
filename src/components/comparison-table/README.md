# Comparison Table

Plans side by side, with a highlight that glides to the plan you pick.

## Spec

One raised column surface (`layoutId`) moves between plans on `spring.layout`. "Only differences" removes rows
every plan shares: they fade out and the rest close the gap with `layout="position"`. Values are ticks, dashes or
short text.

**Patterns.** Shared highlight; layout reflow (§4). Tokens: `spring.layout`, `dur.base|fast`, `exitDur`.

### API

`<ComparisonTable caption plans={[{ id, name, price, note? }]} features={[{ name, values: { [planId]: true | false | "10 GB" } }]} value? onValueChange? action? />`

### Accessibility

Native table; ticks and dashes read "Included" / "Not included"; plan buttons are toggle buttons named "Compare …".
**Reduced motion:** the highlight jumps; rows update in place.

### Acceptance checks

1. Values readable; selecting a plan. *(unit)*
2. "Only differences" hides shared rows. *(unit)*
