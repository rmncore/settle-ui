# Mega Menu

Disclosure navigation with one panel that morphs between sections.

## Spec

All panels share one grid cell and are measured with `ResizeObserver`. The surface clips to the active
panel's size (`clip-path: inset()` on `spring.layout`), and panels cross-slide in the direction of travel
(`distance.tabSlide × 2`, `dur.base`). Hover opens on a mouse and closes `delay.tooltipSkip` after
leaving; a click right after hover keeps it open. The chevron turns on `spring.snappy`.

**Patterns.** One morphing surface; clip-path instead of size (§4). Tokens: `spring.layout|snappy`, `distance.tabSlide|tooltipOffset`, `delay.tooltipSkip`, `radius.lg`.

### API

`<MegaMenu sections={[{ label, content }]} label="Main" />`

### Accessibility

Disclosure pattern: buttons with `aria-expanded`/`aria-controls`; inactive panels are `inert`; Escape closes
and refocuses the trigger; outside presses close. Touch: no hover.
**Reduced motion:** panels swap by fading; the surface jumps to size.

### Acceptance checks

1. Click toggles; inactive panels inert. *(unit)*
2. Mouse hover switches; touch doesn't open. *(unit)*
3. Escape closes and returns focus. *(unit)*
