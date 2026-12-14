# Morphing Dialog

A card that opens into a dialog by growing out of itself.

## Spec

Shared-element transition (`layoutId`) for the surface, media and text block on `spring.layout`; radius animates
through motion (`radius.lg` → `radius.xl`). Extra content fades in `dur.fast` after the shape starts. While open,
an invisible copy holds the card's place so nothing reflows.

**Patterns.** Cards morph from the card that opened them (§2.2, §4). Tokens: `spring.layout`, `radius.lg|xl`, `dur.fast|base`, `exitDur`.

### API

`<MorphingDialog title="…" card={<…/>} media?={<img/>} className?>extra content</MorphingDialog>`

### Accessibility

The card is a button (`aria-haspopup="dialog"`, `aria-expanded`) named by `title`, kept mounted so focus returns to
it. Modal behaviour from `useModalLayer`.
**Reduced motion:** no morph; the dialog fades in place.

### Acceptance checks

1. Card opens a named dialog with the extra content; Escape closes and refocuses the card. *(unit)*
2. The dialog leaves after closing (real layout). *(e2e)*
