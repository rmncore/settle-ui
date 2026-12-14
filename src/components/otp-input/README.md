# OTP Input

One-time-code boxes drawn over a single real input, with one focus ring that glides to the next box.

## Spec

**At rest.** `length` (default 6) boxes, 44×56, `--su-surface` with a hairline border and tabular
figures. Optional `groupSize` draws a short dash between groups ("123 – 456").

**Typing.** Each new character rises `distance.charRise` px and fades in over `dur.fast` / `ease.out`.
The focus ring is one shared element (`layoutId`) that glides to the next empty box with
`spring.snappy`, so fast typing reads as one continuous movement. An empty focused box shows a
caret blinking once per `cycle.caret`.

**Invalid.** `invalid` firms up the borders, sets `aria-invalid`, and shakes the row once
(`distance.shake`, `dur.slow`, decaying) each time it becomes invalid.

**Patterns.** Layout and shared elements (§4). Tokens: `spring.snappy`, `dur.fast|slow`,
`ease.out`, `distance.charRise|shake`, `cycle.caret`.

### API

```tsx
<OtpInput aria-label="Verification code" groupSize={3} onComplete={verify} invalid={wrong} />
```

| Prop | Type | Notes |
|---|---|---|
| `length` | `number` | Default 6. |
| `value` / `defaultValue` / `onValueChange` | `string` | Filtered to the mode and length. |
| `onComplete` | `(code) => void` | Once each time the code fills up. |
| `mode` | `"numeric" \| "alphanumeric"` | Alphanumeric upper-cases. |
| `invalid` | `boolean` | Error style + one shake. |
| `groupSize` | `number` | Visual grouping only. |
| `className` | | On the wrapper. Every other prop (`aria-label`, `name`, `id`, `autoFocus`…) goes on the input. |

### Edge cases

- **Paste / SMS autofill:** handled natively by the real input; separators and letters are filtered.
- **Typing past the end:** ignored (filtered to `length`; no `maxLength`, which would cut pasted
  codes before their separators are removed); `onComplete` doesn't fire twice.
- **Caret moves (arrows, clicks):** the caret is pinned to the end; editing is append/backspace only.
- **One box:** works; ring sits on it.
- **SSR:** renders the final boxes; no focus ring until focused.

### Accessibility

A single `textbox` that screen readers and password managers understand, `autocomplete="one-time-code"`,
`inputmode="numeric"`. Boxes are `aria-hidden`. Name it with `aria-label` or a `<label htmlFor>`.

**Reduced motion:** characters fade in without rising, the ring jumps, no caret blink, no shake
(`aria-invalid` and the border still change).

### Acceptance checks

1. One labelled input with `autocomplete="one-time-code"`; boxes are decorative. *(unit)*
2. Typing fills consecutive boxes and drops disallowed characters. *(unit)*
3. Pasting "482-913" fills all six and calls `onComplete` once. *(unit)*
4. Backspace clears the last box. *(unit)*
5. Exactly one focus ring, on the next empty box, only while focused. *(unit)*
6. Keyboard: Tab focuses, typing fills, ring visible. *(e2e)*
7. Reduced motion: no transform on the row after `invalid`. *(e2e)*

## Design-system exceptions

- The drawn caret blinks (`cycle.caret`) only in the focused empty cell, like a native caret; it is not drawn under reduced motion.
