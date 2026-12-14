# Branching Menu

A menu whose submenus slide in place, like drilling into a folder.

## Spec

The menu grows from its trigger (`scale.enter`, `dur.base`). Entering a submenu slides the new level in from
the end and the old one out the start (`distance.navSlide`); Back reverses. The surface resizes with
`layout` on `spring.layout` (levels use `layout="position"` so text doesn't stretch).

**Patterns.** Content slides in direction of travel (§4). Tokens: `distance.navSlide|tooltipOffset`, `spring.layout`, `scale.enter|press`, `dur.*`.

### API

`<BranchingMenu trigger="Settings" items={[{ label, hint?, onSelect?, items?, disabled? }]} triggerLabel? />`

### Accessibility

Menu button pattern; Up/Down/Home/End move; ArrowRight/Enter opens a submenu, ArrowLeft or Escape goes back,
Escape at the root closes and refocuses; Tab closes. The back row reads "Back to …".
**Reduced motion:** levels fade; no resize animation.

### Acceptance checks

1. Opens on the first item; ArrowRight drills in; ArrowLeft returns. *(unit)*
2. Choosing a leaf runs, closes and refocuses. *(unit)*
