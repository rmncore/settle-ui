# Pill Nav

A row of links in a translucent pill; the current page sits on a raised surface that glides as you navigate.

## Spec

The current link has a raised surface (`layoutId`) that moves on `spring.snappy`; a lighter tint follows a
fine pointer. Translucent bar: `backdrop-filter: blur(20px) saturate(1.4)`.

**Patterns.** Sliding indicator (§4, §10). Tokens: `spring.snappy`, `dur.fast`, `ease.standard`.

### API

`<PillNav items={[{ value, label, href }]} value? defaultValue? onValueChange?(value, event) label="Main" />`
Call `event.preventDefault()` in `onValueChange` for client-side routing.

### Accessibility

`nav` landmark; `aria-current="page"` on the current link; 40px tall links in a 48px bar.
**Reduced motion:** the surface jumps; no hover tint.

### Acceptance checks

1. Marks the current page; clicking moves it and reports the value. *(unit)*
2. Controlled `value` is followed. *(unit)*
