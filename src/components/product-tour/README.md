# Product Tour

A guided tour: the page dims, a window opens around each feature, and the card glides beside it.

## Spec

An SVG mask cuts a rounded window (`radius.md`) from the scrim; the window's rect and the card travel together on
`spring.layout`. The card sits below the target if it fits, else above, clamped to the viewport. Targets are
scrolled into view and re-measured on resize and scroll. A missing target centres the card.

**Patterns.** Choreographed travel (§2.4). Tokens: `spring.layout`, `radius.md`, `scale.enter`, `dur.*`.

### API

`<ProductTour steps={[{ target: "#search", title, body }]} open onOpenChange onStepChange? />`

### Accessibility

Modal dialog; focus moves to the step heading ("Step 2 of 4: …") on every step; Back, Next/Done, Skip; Escape ends;
focus returns to where the tour started.
**Reduced motion:** the window and card jump between steps.

### Acceptance checks

1. Steps advance with position announced; Done ends and returns focus. *(unit)*
2. Escape and Skip end it. *(unit)*
