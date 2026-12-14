# Morphing Icon

Swaps between icons with a short twist: copy → copied, play → pause, sun → moon.

## Spec

The outgoing icon turns 45°, shrinks to `scale.enter` and blurs (`distance.crossfadeBlur`) over
`exitDur(dur.base)`; the incoming one turns in from −45° over `dur.base` / `ease.out`. Both share one
grid cell (`popLayout`), so the size never changes.

**Patterns.** Crossfade with blur (§3). Tokens: `scale.enter`, `distance.crossfadeBlur`, `dur.*`, `exitDur`, `ease.out`.

### API

`<MorphingIcon current={copied ? "check" : "copy"} icons={{ copy: <CopyIcon />, check: <CheckIcon /> }} />`
Size with `className` (default 16px).

### Edge cases

Rapid toggling retargets; at most one leaving icon. Missing key renders nothing.

### Accessibility

Decorative (`aria-hidden`): name the button around it and announce state changes there.
**Reduced motion:** a plain crossfade at `dur.fast`.

### Acceptance checks

1. Decorative; shows the current icon. *(unit)*
2. Changing `current` brings in the new icon. *(unit)*
