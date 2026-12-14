# Split Button

A primary action fused to a chevron that opens related alternatives.

## Spec

Two halves of one ink pill split by a faint divider. The menu grows from the chevron's corner
(`scale.enter`, 4px drop, `dur.base` / `ease.out`; `exitDur` out); the chevron turns on `spring.snappy`.

**Patterns.** Popovers grow from their trigger (§4). Tokens: `scale.enter|press`, `dur.*`, `exitDur`, `spring.snappy`.

### API

`<SplitButton onClick={publish} actions={[{ label, hint?, onSelect, disabled? }]} menuLabel?>Publish</SplitButton>`

### Edge cases

- Disabled items are skipped by arrows. Outside presses close without moving focus.
- The menu opens below, aligned to the end; it isn't portalled.

### Accessibility

WAI-ARIA menu button: `aria-haspopup="menu"`, `aria-expanded`; focus moves to the first item;
Up/Down wrap, Home/End; Enter runs; Escape closes and returns focus; Tab closes.
**Reduced motion:** the menu fades only; the chevron jumps.

### Acceptance checks

1. Main part runs the main action. *(unit)*
2. Opens a menu with focus on the first item; arrows wrap, skipping disabled. *(unit)*
3. Choosing runs, closes and returns focus; Escape and ArrowDown work from the trigger. *(unit)*
