# Breadcrumb

A navigation trail with a hover surface that glides between crumbs; long trails fold their middle.

## Spec

Crumbs are links separated by chevrons (mirrored in RTL); the last is the current page (`aria-current="page"`,
not a link). On a fine pointer one shared surface (`layoutId`) moves between hovered crumbs on `spring.snappy`.
Above `maxVisible` crumbs the middle folds behind a "…" button; expanding fades the hidden crumbs in
(`dur.base`, 4px slide).

**Patterns.** Shared highlight (§4). Tokens: `spring.snappy`, `dur.fast|base`, `ease.out`.

### API

`<Breadcrumb items={[{ label, href }]} maxVisible={4} expandLabel? />`; rest on the `nav`.

### Accessibility

`nav` named "Breadcrumb", ordered list, current page marked, 44px link height. Separators are decorative.
**Reduced motion:** no hover surface; expanding fades only.

### Acceptance checks

1. Landmark, links, current page not a link. *(unit)*
2. Long trails fold and expand in place. *(unit)*
