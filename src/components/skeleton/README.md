# Skeleton

Placeholder shapes with a quiet light sweep, and a hand-off from placeholder to content with no gap.

## Spec

**Block.** A shape tinted 7% `--su-fg` (`--su-radius-sm` by default; size and round it with utilities).
A soft band (6% `--su-fg`, transparent edges) sweeps across once per `cycle.sweep`, linear,
transform-only. Slow on purpose: it should read as "waiting", not "busy".

**Reveal.** Placeholder and content share one grid cell. When `loading` turns false, the placeholder
fades out with a `distance.crossfadeBlur` blur while the content fades in from the same blur over
`dur.base` / `ease.out` (exit `exitDur`). Shaped alike, nothing moves; only the surface resolves.

**Patterns.** Skeleton-to-content (§10), crossfade with blur (§3), constant motion (§4). Tokens:
`cycle.sweep`, `dur.fast|base`, `exitDur`, `ease.out`, `distance.crossfadeBlur`.

### API

```tsx
<Skeleton.Reveal
  loading={!order}
  loadingLabel="Loading order"
  fallback={<div className="flex gap-3"><Skeleton.Block className="size-10 rounded-full" /><Skeleton.Block className="h-4 w-40" /></div>}
>
  <OrderRow order={order} />
</Skeleton.Reveal>
```

| Part | Props |
|---|---|
| `Block` | `className` for size/shape, rest on the `div`. |
| `Reveal` | `loading`, `fallback`, `loadingLabel`, `children`, rest on the region `div`. |

### Edge cases

- **Different shapes:** the cell takes the larger of the two while both are present, then the
  smaller; height can change once, at the end. Shape the fallback like the content.
- **Flapping `loading`:** crossfades retarget from their current opacity.
- **Many blocks:** each sweep is a compositor-only transform; offscreen ones aren't painted.
- **SSR:** whichever side `loading` selects renders directly, no entrance.

### Accessibility

Blocks are `aria-hidden`. The region sets `aria-busy` and announces `loadingLabel` through a
`role="status"` while loading.

**Reduced motion:** no sweep (static tint); the hand-off is opacity-only at `dur.fast`.

### Acceptance checks

1. Blocks are `aria-hidden` and sweep. *(unit)*
2. Reduced motion: no sweep element. *(unit)*
3. Loading: `aria-busy`, announced, content absent. *(unit)*
4. Hand-off: not busy, content present, placeholder removed after its exit. *(unit)*
5. Not loading at first: no placeholder. *(unit)*
6. The sweep animates `transform` only. *(e2e)*

## Design-system exceptions

- The sweep is a transparent → 6% `--su-fg` → transparent gradient on an endless linear loop: it *is* the loading signal. It exists only while `loading`, and is removed under reduced motion.
