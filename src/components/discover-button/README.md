# DiscoverButton

A call-to-action button or link. When you point at it or tab to it, the label rolls over to a fresh
copy of itself and the arrow nudges forward. It leans a few pixels toward your cursor, and when you
press it, it gives slightly.

## Spec

**At rest.** A pill at least 44px tall: label and a small arrow. `solid` is `--su-fg` on `--su-bg`
(inverted), `quiet` is `--su-accent` text on a transparent surface. The visible focus ring is drawn on
the pill.

**Hover / keyboard focus.** The label rolls one word at a time: each word slides up and out of a
clipped line while its copy slides in from below. Words are staggered by `stagger.tight`, and the
total stagger is capped at `dur.slow` so long labels still land promptly. Each word takes `dur.base`
with `ease.out`. Rolling back uses `exitDur(dur.base)`. The arrow nudges `ARROW_NUDGE` (3px) toward
the inline end. The roll is state-driven, so leaving mid-roll retargets every word from where it is,
with no restart and no jump. Only `:focus-visible` triggers the roll, so focus from a mouse click
doesn't leave the button rolled once the pointer leaves.

**Magnetic pull.** With a fine hover pointer (`useMotionPreference().canHover`), the pill follows
`MAGNET_PULL` (0.2) of the pointer's offset from its centre, clamped to ±`MAGNET_MAX` (4px), through
`useSpring` with `spring.snappy`. It springs home on leave. The hit area stays still while only the
visual pill moves, so the edge never escapes the pointer and there is no jitter.

**Press.** The pill scales to `scale.press` (`dur.instant`, `ease.out`) on pointer down, Enter or
Space, and releases on pointer up, leave, cancel, key up or blur (`dur.fast`).

**Patterns.** Press and hover (§4), pointer-following through `useSpring` (§4), text by words (§4).
Tokens: `dur.instant`, `dur.fast`, `dur.base`, `dur.slow`, `exitDur`, `ease.out`, `stagger.tight`,
`spring.snappy`, `scale.press`.

### API

```tsx
<DiscoverButton href="/lamp">Explore the lamp</DiscoverButton>
<DiscoverButton variant="quiet" onClick={addToBag}>Add to bag</DiscoverButton>
```

| Prop | Type | Notes |
|---|---|---|
| `children` | `ReactNode` | The label. A string rolls word by word; other content rolls as one piece. |
| `href` | `string` | Renders an `<a>`. Without it, a `<button type="button">`. |
| `variant` | `"solid" \| "quiet"` | Default `solid`. |
| `className`, rest | | Spread on the root `a` / `button` (the stationary hit area). |

### Edge cases

- **Fast hover in/out:** every word and the arrow retarget from their current position.
- **Long labels:** the label never wraps (`white-space: nowrap`). Total stagger is capped.
- **Non-string children** (icons, elements): rolled as a single unit.
- **Touch:** no hover roll and no magnet. Press scale still gives feedback.
- **RTL:** the arrow is mirrored and nudges toward the inline end.
- **Disabled button:** dimmed, no press.
- **SSR:** renders the resting label. Nothing animates until it's interacted with.

### Accessibility

A native `a` or `button`, so Enter/Space work natively. The rolling copy and the arrow are
`aria-hidden`, so the accessible name is the label, read once. The focus ring is drawn on the pill
with `group-focus-visible`.

**Reduced motion:** no roll, no magnet, no nudge and no press scale. Only the background colour
changes on hover, at `dur.fast` with `ease.standard`.

### Acceptance checks

1. With `href` it renders a link, without it a button, and the accessible name is the label once. *(unit)*
2. Hovering with a mouse rolls the label (`data-state="rolled"`); leaving returns it to rest. *(unit)*
3. Touch hover doesn't roll. *(unit)*
4. The magnet moves the pill by at most `MAGNET_MAX` and only with a fine hover pointer. *(unit)*
5. Pressing scales the pill to `scale.press`. *(unit)*
6. Reduced motion: no rolling copy is rendered and hover doesn't roll. *(unit + e2e)*
7. Keyboard: Tab focuses it with a visible ring, the label rolls, and Enter activates it. *(e2e)*
8. Hovering doesn't re-render React per frame while the magnet follows the pointer. *(unit)*

## Notes

- Animates `transform` only (word `y`, arrow `x`, pill `x`/`y`/`scale`). Colour changes are CSS
  transitions.
- React renders only when hover or focus starts or ends. Magnet values live in motion values.
- Local constants (proposed tokens): `MAGNET_PULL = 0.2` (fraction of pointer offset followed),
  `MAGNET_MAX = 4` (px clamp), `ARROW_NUDGE = 3` (px).
