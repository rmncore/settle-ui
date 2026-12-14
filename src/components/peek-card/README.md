# Peek Card

A preview that grows out of a link after a short hover or on keyboard focus.

## Spec

Opens after `delay.tooltip` on a mouse (instantly on focus), closes `delay.tooltipSkip` after leaving. Grows from
the link's corner (`scale.enter`, 4px drop, `dur.base`).

**Patterns.** Popovers grow from their trigger (§4). Tokens: `delay.tooltip|tooltipSkip`, `scale.enter`, `distance.tooltipOffset`, `dur.*`.

### API

`<PeekCard content={<Profile/>} cardClassName?><a href="/ada">Ada</a></PeekCard>`; one focusable child.

### Accessibility

The child gets `aria-describedby` pointing at a visually hidden copy of the content (read once); the visual card is
`aria-hidden`, so keep it non-interactive. Escape closes. Touch: no hover; focus still opens it.
**Reduced motion:** fades only.

### Acceptance checks

1. The link is described by the preview. *(unit)*
2. Opens on focus, Escape closes. *(unit)*
3. Hover opens only after the delay; touch doesn't. *(unit)*
