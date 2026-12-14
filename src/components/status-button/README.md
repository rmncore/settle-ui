# Status Button

One button for the whole life of an action: idle → loading → success or error.

## Spec

The button's width is reserved for its widest state, so it never resizes. On each change the new
label rises `travel.lineIn` of a line from below with `scale.enter` and a `distance.crossfadeBlur`
blur, while the old one leaves upward (`dur.base` / `exitDur`). Loading shows the spinner; success
fills with the accent and draws a tick; error shows a cross and shakes once (`distance.shake`).

**Patterns.** Inline success states, crossfade with blur (§3, §10). Tokens: `travel.*`, `scale.enter`,
`distance.crossfadeBlur|shake`, `dur.fast|base|slow`, `exitDur`, `ease.out`.

### API

`<StatusButton status={status} labels={{ idle: "Save", loading: "Saving", success: "Saved", error: "Try again" }} onClick={save} />`
You drive `status`; rest on the `button`.

### Edge cases

- Rapid status changes: label transitions retarget; only one label is in the layout.
- Loading: clicks blocked, focus kept (`aria-busy`).
- SSR: shows the given status.

### Accessibility

Named by the current label. A `role="status"` outside the button announces non-idle states.
**Reduced motion:** labels fade, no shake, the tick fades in.

### Acceptance checks

1. Named by the label; changes announced outside the name. *(unit)*
2. Loading blocks clicks, stays focusable. *(unit)*
3. All labels reserved (no width change). *(unit)*
