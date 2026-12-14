# Pricing

Plans side by side with a monthly/yearly switch where only the changing digits move.

## Spec

**At rest.** Optional heading, a `SegmentedControl` (Monthly / Yearly with a "−20%" tag computed
from the plans), and plan cards: name, one-line description, price, a billing line, CTA, features.
The featured plan has an accent hairline, "Most popular" tag and the accent CTA.

**Switching.** The switch glides; each price rolls only its changed digits (`RollingNumber`); the
billing line ("per month, $144 billed yearly") swaps in a reserved line (`dur.fast`, 4px rise).
Nothing else moves.

### API

| Prop | Type | Notes |
|---|---|---|
| `plans` | `{ id, name, description?, price: { monthly, yearly }, features, cta, onSelect?, featured? }[]` | Yearly is the per-month equivalent. |
| `value` / `defaultValue` / `onValueChange` | `"monthly" \| "yearly"` | Default yearly. |
| `title`, `currency`, `locale`, `featuredLabel` | | |

### Edge cases

Free plans read "Free forever". One plan, or many, wrap with `auto-fit`. No yearly saving → no tag.

### Accessibility

Radio group "Billing period"; the tag reads "save 20%". Each plan is a list item named by its
heading. **Reduced motion:** digits switch; the billing line fades only.

### Acceptance checks

1. `maxSaving` is computed from plans. *(unit)*
2. Yearly by default with the billed-yearly line and featured tag. *(unit)*
3. Monthly updates prices; CTAs receive the current period. *(unit)*
4. Switching changes no card's height (CLS 0). *(e2e)*
