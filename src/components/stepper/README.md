# Stepper

Progress through a multi-step flow: completing a step draws its tick and fills the connector to the next.

## Spec

**At rest.** Numbered 32px circles joined by hairlines, names underneath. Complete: ink-filled with a
tick. Current: ink outline. Upcoming: muted.

**On advance.** The circle's fill crosses over at `dur.fast`, the number fades out and the tick draws
(`pathLength`, `dur.base`, `ease.out`); the connector fills from the start side (`scaleX`,
`spring.layout`). Going back empties it on the same spring and the number returns.

**Patterns.** Inline success (§10). Tokens: `spring.layout`, `dur.fast|base`, `ease.out`.

### API

```tsx
<Stepper aria-label="Checkout" steps={["Bag", "Shipping", "Payment", "Review"]} current={step} onStepClick={setStep} />
```

| Prop | Notes |
|---|---|
| `steps` | Names in order. |
| `current` | Current index; `steps.length` = all complete. |
| `onStepClick` | Makes completed steps buttons ("Go back to …"). |
| `className`, rest | On the `ol`. |

### Edge cases

- **Jumping several steps:** every connector animates at once on the same spring.
- **Long names:** wrap under the circle (max 7rem).
- **RTL:** connectors fill from the right.
- **SSR:** renders the final state (`initial={false}`).

### Accessibility

An ordered list; `aria-current="step"` on the current item; visually hidden "(completed)" / "(current)".
Back-navigation buttons are named and have 44px hit areas.

**Reduced motion:** ticks fade in, connectors jump.

### Acceptance checks

1. Current step has `aria-current`; states are spoken. *(unit)*
2. Display-only without `onStepClick`. *(unit)*
3. Completed steps are named buttons that call back. *(unit)*
4. `current = length` completes all. *(unit)*
