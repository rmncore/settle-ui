# Menu Toggle

The three-bar menu button that folds into a close mark.

## Spec

Opening: the top and bottom bars slide to the middle and rotate ±45° on `spring.snappy`, crossing
into an ×; the middle bar shrinks and fades over `dur.fast`. Closing reverses from wherever the bars
are. 44px round button with a hover tint.

**Patterns.** Toggle spring, press (§3, §4). Tokens: `spring.snappy`, `dur.instant|fast`, `scale.press`.

### API

`<MenuToggle open? defaultOpen? onOpenChange? label="Menu" aria-controls="site-nav" />`; rest on the `button`.

### Accessibility

Named by `label`; state via `aria-expanded`; pair `aria-controls` with the menu.
**Reduced motion:** the bars jump between shapes.

### Acceptance checks

1. Toggles `aria-expanded` and reports changes (click and Enter). *(unit)*
2. Controlled without updates: unchanged. *(unit)*
