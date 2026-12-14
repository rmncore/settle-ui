# Badge

A small status label, with an optional live dot or a remove button.

## Spec

24px pill, `text-xs`, tabular figures. Tones: `neutral` (hairline tint), `accent` (12% accent),
`outline`. `dot="live"` adds a slow ping (`cycle.ping`, transform + opacity) behind the dot.
Inside `AnimatePresence`, badges enter and leave from `scale.enter` and shift position with a
transform-only layout animation, so chip lists reflow smoothly.

**Patterns.** Tokens: `cycle.ping`, `scale.enter`, `dur.fast|base`, `ease.out`.

### API

`<Badge tone? dot? onRemove? removeLabel?>Beta</Badge>`; rest on the `span`.

### Edge cases

The ping is the only loop; use `live` only for something happening now. Long text doesn't wrap.

### Accessibility

Text is the content. The remove button is named "Remove …" and has a 44px hit area.
**Reduced motion:** no ping; enter/exit fade only.

### Acceptance checks

1. Renders text with a tone. *(unit)*
2. Live dot pings except under reduced motion. *(unit)*
3. Remove button is named and calls back. *(unit)*

## Design-system exceptions

- The `live` dot pings on an endless loop because it reports a live state; it pauses while the badge is offscreen (`animation-play-state`) and is not rendered under reduced motion.
