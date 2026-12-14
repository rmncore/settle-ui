# Tooltip

A short description that grows out of the side of its trigger.

## Spec

**At rest.** Nothing visible. The description is always in the DOM (`hidden`) so the trigger's
`aria-describedby` resolves.

**Open.** A small ink-on-paper bubble (`--su-fg` / `--su-bg`, `--su-radius-sm`, `--su-shadow-md`)
grows from the trigger's side: transform origin on that side, `scale.enter` → 1, opacity 0 → 1 and
`distance.tooltipOffset` px of travel away from the trigger over `dur.fast` / `ease.out`. Closes over
`exitDur(dur.fast)` back toward the trigger.

**Timing.** Mouse hover opens after `delay.tooltip`; once a tooltip has closed, others open instantly
for `delay.tooltipSkip`, so scanning a toolbar doesn't wait on every icon. Keyboard focus opens
immediately; mouse clicks don't open it. Touch never triggers hover tips.

**Patterns.** Popovers grow from their trigger (§4). Tokens: `delay.tooltip|tooltipSkip`,
`distance.tooltipOffset`, `scale.enter`, `dur.fast`, `exitDur`, `ease.out`.

### API

```tsx
<Tooltip content="Copy link" side="bottom">
  <button aria-label="Copy">…</button>
</Tooltip>
```

| Prop | Type | Notes |
|---|---|---|
| `content` | `ReactNode` | Short, non-interactive text. |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | Default `top`. |
| `openDelay` | `number` | Seconds; default `delay.tooltip`. |
| `children` | one element | Focusable trigger; receives `aria-describedby` (merged with its own). |
| `className`, rest | | On the wrapping `span`. |

### Edge cases

- **Inside `overflow: hidden`:** positioned absolutely next to the trigger, so a clipping ancestor
  clips it. Use it where there's room, or put the trigger outside the clipped box.
- **Long content:** wraps at 16rem.
- **Fast pass over a toolbar:** pending opens are cancelled on leave; skip-delay makes the next one instant.
- **Interactive content:** not supported (it's a description, not a popover).
- **SSR:** renders closed.

### Accessibility

`role="tooltip"` referenced by `aria-describedby`; opens on focus, closes on blur and Escape (WCAG
1.4.13 dismissible). The visible bubble is `aria-hidden` so it isn't read twice.

**Reduced motion:** opacity only, no scale or travel.

### Acceptance checks

1. Trigger's accessible description is the content while closed; existing `aria-describedby` kept. *(unit)*
2. Keyboard focus opens immediately; Escape and blur close. *(unit)*
3. Mouse hover opens only after the delay; leaving first cancels it. *(unit)*
4. Touch hover never opens it. *(unit)*
5. The bubble's transform origin is on the trigger's side. *(e2e)*
6. Reduced motion: no transform on the open bubble. *(e2e)*
