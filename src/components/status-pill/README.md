# StatusPill

A compact pill that reports something in progress and grows into a card with the details when you
open it — one surface, never a second panel.

## Spec

**Collapsed.** An inverted pill (`--su-fg` surface, `--su-bg` text) showing the `summary` (e.g. a
progress ring, "Uploading 3 files", "62%").

**Expanding.** The pill's surface morphs into a card (`layout`, `spring.layout`), its radius easing
from pill to `radius.xl` through motion so corners stay true mid-morph. The summary row stays put at
the top (`layout="position"`, never stretched). The surface leads; the details follow a beat later
(`dur.instant` delay), fading and rising 6px with `ease.out` over `dur.base`.

**Collapsing.** Details leave first and faster (`exitDur(dur.fast)`, no delay); the surface shrinks
back to the pill.

**Patterns.** Layout and shared elements (§4); "one surface that morphs" (§4); choreography (§2).
Tokens: `spring.layout`, `radius.*`, `dur.*`, `ease.out`, `exitDur`.

### API

```tsx
<StatusPill summary={<><Ring value={0.62} /> Uploading 3 files</>}>
  <FileList files={files} />
</StatusPill>
```

| Prop | Type | Notes |
|---|---|---|
| `summary` | `ReactNode` | Collapsed content; stays as the header when expanded. |
| `children` | `ReactNode` | Details shown when expanded. |
| `expanded` / `defaultExpanded` / `onExpandedChange` | `boolean` | Controlled or uncontrolled. |
| `className`, rest | | Spread on the root. |

### Edge cases

- **Summary changes while open/closed** (live progress): the surface re-measures with layout; text
  uses tabular figures in the demo so widths don't jitter.
- **Rapid toggling:** layout animations retarget from the current shape; details `AnimatePresence`
  never duplicates.
- **Long details:** card scrolls internally past `max-h-[60svh]`.
- **Click outside / Escape:** collapses; Escape returns focus to the summary button.
- **SSR:** renders collapsed (or expanded if `defaultExpanded`) with no animation.

### Accessibility

Disclosure pattern: the summary is a `button` with `aria-expanded` and `aria-controls` pointing at the
details region. The root is `role="status"`-free on purpose: put a live region inside `summary` only
if updates should be announced (the demo announces completion once).

**Reduced motion:** no morph travel — the surface switches size instantly and the details fade at
`dur.fast`.

### Acceptance checks

1. Summary button toggles `aria-expanded` and shows/hides the details region it controls. *(unit)*
2. Controlled: without a new `expanded` prop, clicks only call `onExpandedChange`. *(unit)*
3. Escape collapses and keeps focus on the summary button. *(unit)*
4. Pointer down outside collapses; inside does not. *(unit)*
5. Rapid toggling leaves exactly one details region when open, none when closed. *(unit)*
6. Corners stay round mid-morph (radius animated through motion). *(e2e screenshot mid-way, manual)*
7. Reduced motion: the surface has its final size immediately after opening. *(e2e)*

## Notes

- Layout animations are transform-based; only `transform`, `opacity` and motion's radius correction
  animate.
