# Density Lens

A magnifying lens for dense content that follows the mouse through a soft spring.

## Spec

A 160px circle follows the pointer via `useSpring(follow.soft)`; inside, an `inert`, `aria-hidden` copy of the content
is scaled by `magnify.scale` about the same point, at the original width (measured with `ResizeObserver`) so it
wraps identically. The lens fades in from `scale.enter`.

**Patterns.** Pointer-following through springs (§4). Tokens: `follow.soft`, `magnify.scale`, `scale.enter`, `dur.fast`.

### API

`<DensityLens size? zoom?>{chart}</DensityLens>`

### Edge cases

The copy duplicates the content's DOM: avoid ids inside, and keep the content light.

### Accessibility

The lens is a visual aid only; the content stays readable and is exposed once. Touch: off.
**Reduced motion:** the lens tracks 1:1 (no spring).

### Acceptance checks

1. Content exposed once; the copy is hidden and inert. *(unit)*
2. On for a mouse, not for touch. *(unit)*
