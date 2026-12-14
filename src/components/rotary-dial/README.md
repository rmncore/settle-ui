# Rotary Dial

A control you turn like hardware: it follows your hand around its centre, keeps turning a little when
flicked, then settles on the nearest step. (Roadmap: "torque-dial".)

## Spec

**At rest.** A raised 120px knob with a notch, a 270° (`dial.sweep`) track arc with an accent fill up
to the value, 28 hairline ticks around it, and the formatted value in the centre.

**Turning.** The knob follows the pointer's angle around its centre 1:1 (unwrapped across 6 o'clock),
with `gesture.rubberBand` resistance past either end. The readout and fill update from the angle
every frame through motion values (no React renders).

**Release.** Angular velocity over the last `gesture.velocityWindow` ms is projected
(`× gesture.momentum`), clamped, snapped to `step`, and the knob settles there with `spring.soft`, a
"heavy" feel. Keyboard and controlled changes use `spring.snappy`.

**Patterns.** Driven by input; drag with momentum and snap (§4). Tokens: `dial.sweep`, `gesture.*`,
`spring.soft|snappy`.

### API

```tsx
<RotaryDial aria-label="Temperature" min={16} max={28} step={0.5} defaultValue={21} format={(v) => `${v}°`} />
```

| Prop | Notes |
|---|---|
| `value` / `defaultValue` / `onValueChange` | Fires when the dial settles. |
| `min`, `max`, `step` | Default 0, 100, 1. |
| `format` | Readout and `aria-valuetext`. |
| `aria-label` / `aria-labelledby` | Name. |
| `disabled`, `className`, rest | On the slider `div`. |

### Edge cases

- **Spinning past the end:** resisted, then settles at the bound.
- **Grabbing during a settle:** the spring is interrupted and the knob follows from where it is.
- **Fine steps:** momentum snapping uses `step`, so `0.5` works.
- **SSR:** renders at the value (motion value initialised from state).

### Accessibility

`role="slider"` with `aria-valuenow/min/max/text`. Arrows ±step, PageUp/PageDown ±10 steps, Home/End.
Focus ring offset around the dial. 176px target.

**Reduced motion:** no momentum and no spring; the knob still follows the hand (it is the input) and
jumps to the snapped value on release.

### Acceptance checks

1. Slider semantics with formatted text. *(unit)*
2. Keys step, page and jump within bounds. *(unit)*
3. A quarter turn clockwise raises the value by a third of the range. *(unit)*
4. Disabled: not focusable, keys ignored. *(unit)*
5. Turning doesn't re-render React per frame. *(e2e: knob transform changes while `aria-valuenow` holds)*
