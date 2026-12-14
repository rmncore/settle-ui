# Selection Bar

A floating bar of bulk actions that rises from the bottom edge when something is selected.

## Spec

Enters from below (`y: 120%`, `scale.enter`) over `dur.slow` / `ease.drawer` and sinks away the same way.
The count rolls on change (`travel.lineIn|lineOut`, 2px blur). Ink surface, `SelectionAction` buttons.

**Patterns.** Sheets slide from their edge (§2.2). Tokens: `dur.slow|base`, `ease.drawer|out`, `travel.*`, `scale.enter`.

### API

`<SelectionBar count={n} noun?={(n) => …} onClear?><SelectionAction>Delete</SelectionAction></SelectionBar>`

### Accessibility

`role="toolbar"` named "Selection actions"; a status announces the count once per change.
**Reduced motion:** fades; the count swaps without rolling.

### Acceptance checks

1. Appears with a selection, announces the count, clears and leaves. *(unit)*
