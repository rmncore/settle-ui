# Expanding Icon Button

A round icon button that opens into a labelled pill on hover or keyboard focus.

## Spec

The button's box is always the full pill, so nothing around it moves. At rest the ink surface is
clipped to a 44px circle (`clip-path: inset()`); opening unclips it on `spring.snappy` while the label
fades in and slides `distance.tabSlide` px out from under the icon. RTL mirrors the whole button.

**Patterns.** Clip-path instead of width (§4, §7). Tokens: `spring.snappy`, `distance.tabSlide`, `dur.fast`, `scale.press`.

### API

`<ExpandingIconButton icon={<PhoneIcon />} label="Book a call" expanded? />`; rest on the `button`.

### Edge cases

- Touch: no hover; pass `expanded` to show the label there.
- Mouse focus (click) doesn't expand; keyboard focus does.
- The reserved width means the invisible part is still clickable; place it where that's fine.

### Accessibility

Always named by `label`; the visible label is `aria-hidden` (no double reading). 44px tall.
**Reduced motion:** the surface and label fade instead of unclipping and sliding.

### Acceptance checks

1. Named by its label. *(unit)*
2. Mouse hover opens, touch doesn't. *(unit)*
3. Keyboard focus opens; `expanded` holds it open. *(unit)*
