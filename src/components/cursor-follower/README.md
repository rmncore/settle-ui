# Cursor Follower

A soft ring that trails the mouse in an area and grows around clickable things.

## Spec

The ring follows via `useSpring(follow.soft)`, sized `distance.cursorRing`, growing to `distance.cursorRingTarget`
(by scale, so no layout) over links, buttons and `[data-cursor]`; a `data-cursor` label ("Play") fills it. State
only changes when the target under the pointer changes, never per frame. The real cursor stays visible.

**Patterns.** Smoothed cursor follower (§4, §10). Tokens: `follow.soft`, `distance.cursorRing|cursorRingTarget`, `dur.base`.

### API

`<CursorArea targets?="a, button, [data-cursor]">{content}</CursorArea>`

### Accessibility

Decorative (`aria-hidden`); nothing depends on it. Touch: off.
**Reduced motion:** off.

### Acceptance checks

1. Decorative ring follows a mouse and shows a target's label. *(unit)*
2. Off under reduced motion. *(unit)*
