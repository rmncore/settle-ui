# TextReel

A short column of lines that streams like captions or a release log: each new line rises in at the
bottom, the lines above step up and dim with age, and the oldest leaves at the top. Only the last
few lines stay on screen.

## Spec

**At rest.** Up to `maxVisible` lines (default `REEL_VISIBLE_LINES` = 4), bottom-aligned in a box
whose height is reserved for exactly that many lines, so the page never shifts as lines arrive.
The newest line is full strength; older lines fade by age from `REEL_OPACITY.recent` down to
`REEL_OPACITY.oldest`.

**On a new line** (the parent appends to `lines`). The new line rises from `y: 60%` at opacity 0
into place. Lines already showing move up to their new rows with `layout="position"` and
`spring.layout`, while their opacity steps down over `dur.base` (`ease.out`). The line that falls
off the top is popped out of flow (`AnimatePresence mode="popLayout"`), lifts by 50% and fades over
`exitDur(dur.base)`. Rapid appends retarget every spring from where it is.

**Patterns.** Layout and shared elements (§4: `layout="position"`, small tree); enter/exit (§3).
Tokens: `spring.layout`, `dur.base`, `exitDur`, `ease.out`, `dur.fast` (reduced motion).

### API

```tsx
const [lines, setLines] = useState<string[]>([]);
// …append as entries arrive
<TextReel aria-label="Release notes" lines={lines} maxVisible={4} />
```

| Prop | Type | Notes |
|---|---|---|
| `lines` | `readonly string[]` | The whole history, oldest first. Append to it; the reel shows the tail. |
| `maxVisible` | `number` | Lines kept on screen. Default `REEL_VISIBLE_LINES` (4). |
| `aria-label` | `string` | Names the log. Recommended. |
| `className`, `style`, rest | | Spread on the root `div`. Set `--su-reel-gap` to change line spacing (default 0.625rem). |

Lines are keyed by their position in `lines`, so pass the full history (an append-only array). If
you replace the history (e.g. "replay"), shorter arrays are fine: removed lines leave, new ones enter.

### Edge cases

- **Empty:** an empty log with its height still reserved; nothing animates.
- **One line:** full strength, no dimming.
- **Many lines at once** (e.g. history loaded in one go): only the tail renders; on the first render
  nothing animates (`initial={false}`).
- **Long lines:** lines wrap. Height is reserved in `lh` for single-line rows; if wrapped lines need
  more, the oldest is clipped at the top (`overflow: clip` with a half-line clip margin so the
  leaving line is not cut mid-fade).
- **Duplicate text:** keys are positions, not text, so repeated lines are fine.
- **Resize:** height is in `lh` + the gap variable, so it follows font size; layout animation
  only runs on changes in `lines`.
- **SSR:** the initial lines render in their final state.

### Accessibility

The root is `role="log"` with `aria-live="polite"` and `aria-relevant="additions"`, so each new line
is announced once, in order, and dimming or removal is never announced. A line that is leaving is
`aria-hidden` while it fades. Name the log with `aria-label`.

Dimmed lines are older context; the newest line always meets contrast at full strength. If the
stream runs on its own for more than five seconds, give it a Pause control (WCAG 2.2.2) — the demo
does.

**Reduced motion:** no translation and no layout movement — lines swap rows instantly; entering,
leaving and dimming are opacity-only at `dur.fast`.

### Acceptance checks

1. The root is a polite `role="log"` that announces additions only. *(unit)*
2. Only the last `maxVisible` lines render; the box height is reserved for them. *(unit)*
3. Appending keeps existing lines as the same DOM nodes. *(unit)*
4. Opacity falls with age: newest 1, then strictly decreasing to `REEL_OPACITY.oldest`. *(unit)*
5. A line that falls off the top is `aria-hidden` while it leaves. *(unit)*
6. A new line enters from below; under reduced motion it has no transform. *(unit + e2e)*
7. Keyboard: the demo's Pause button stops the stream. *(e2e)*

## Notes

- Animates `transform` (enter, exit, layout) and `opacity` only.
- Perf: one React render per appended line; layout tree is at most `maxVisible + 1` items.
- Proposed tokens: `REEL_OPACITY.recent` (0.56) and `REEL_OPACITY.oldest` (0.28) as
  `opacity.recent` / `opacity.faded`; the 60% / 50% line travel; `REEL_VISIBLE_LINES`.
