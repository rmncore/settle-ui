# Ripple Button

A press sends a soft ring of light out from the exact point you touched.

## Spec

On pointer down a circle sized to reach the farthest corner appears at the press point (from the
centre for Enter/Space), grows from `0.08` to full over `dur.slow` / `ease.out` and fades over
`dur.scene` (18% of the text colour, so it works on any variant). Up to three overlap; older ones are
dropped. The button also presses to `scale.press`.

A ripple is the one element allowed to start almost from nothing: it *is* the touch point.

**Patterns.** Press feedback (§4). Tokens: `dur.instant|slow|scene`, `ease.out`, `scale.press`.

### API

`<RippleButton variant="primary" | "secondary">Add to bag</RippleButton>`; rest on the `button`.

### Edge cases

- Mashing: capped at three layers. Disabled: no ripple.
- SSR: plain button.

### Accessibility

Native button; ripples are `aria-hidden`.
**Reduced motion:** a brief, faint flash of the whole surface (opacity only), no press scale.

### Acceptance checks

1. Clicks work. *(unit)*
2. Ripple at the press point; keyboard ripples from the centre; decorative. *(unit)*
3. At most three ripples. *(unit)*
