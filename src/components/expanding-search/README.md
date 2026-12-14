# Expanding Search

A search icon that opens into a field without moving anything around it.

## Spec

The form keeps its full width; the surface is clipped to a 44px circle when closed and unclips on
`spring.snappy`. The field fades in a beat later. Escape clears and folds it; blurring an empty field folds it.
RTL mirrors the whole control (text un-mirrored).

**Patterns.** Clip-path instead of width (§4). Tokens: `spring.snappy`, `dur.instant|fast`, `scale.press`.

### API

`<ExpandingSearch value? defaultValue? onValueChange? onSearch? label="Search" width={260} />`

### Accessibility

`role="search"`; the button has `aria-expanded`; the closed field is out of the tab order.
**Reduced motion:** the surface fades instead of unclipping.

### Acceptance checks

1. Opens focused; Enter searches the trimmed query; Escape clears, folds and refocuses the button. *(unit)*
2. The form's box doesn't change size when opening. *(e2e)*
