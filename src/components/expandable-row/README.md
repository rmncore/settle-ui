# Expandable Rows

List rows that open a detail panel underneath.

## Spec

The detail unrolls with `clip-path: inset()` (no height animation) over `dur.base` while rows below glide down with
`layout="position"` on `spring.layout`. The chevron turns on `spring.snappy`. Multiple or single open.

**Patterns.** Clip-path instead of height (§4). Tokens: `dur.base`, `exitDur`, `spring.layout|snappy`.

### API

`<ExpandableRows headers={[...]} items={[{ id, cells: [...], detail }]} template? open? defaultOpen? onOpenChange? multiple />`

### Accessibility

Each row is a disclosure button in a heading, with column names read before values; the detail is a named region.
**Reduced motion:** fades only.

### Acceptance checks

1. Disclosure rows reveal a named region. *(unit)*
2. Single mode closes the other row. *(unit)*
