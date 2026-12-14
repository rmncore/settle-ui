# Focus Mode

Pointing at (or tabbing to) one item quietly dims its siblings.

## Spec

Pure CSS with `:has()`: siblings of the hovered (fine pointer only) or keyboard-focused item fade to
`opacity.subdued` over `dur.fast` / `ease.standard`. No JavaScript per move.

**Patterns.** Bento hover focus (§10). Tokens: `opacity.subdued`, `dur.fast`, `ease.standard`.

### API

`<FocusGroup dim?><FocusItem>…</FocusItem></FocusGroup>`; both spread props.

### Accessibility

Only opacity changes, and dimmed items stay readable (contrast: keep body text in items at least AA at the dim level).
**Reduced motion:** unchanged (opacity only).

### Acceptance checks

1. Dim level comes from the token; items are marked. *(unit)*
2. Hovering one item dims the others. *(e2e)*
