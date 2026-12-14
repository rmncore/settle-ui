# FlipText

One word in a sentence that quietly turns over to the next: "A notebook for *meetings* →
*manuscripts* → *lesson plans*". The outgoing word lifts away with a hint of blur; the next rises
into its place. The line never changes width.

## Spec

**At rest.** Plain inline text in the surrounding type. All words are stacked invisibly in one grid
cell, so the component is always as wide as the widest word and the sentence around it never
reflows.

**On change** (every `interval` ms, default `FLIP_INTERVAL` = 2600ms). The current word leaves
upward (`y: -40%`, opacity 0, `blur(distance.crossfadeBlur)`) over `exitDur(dur.slow)` with
`ease.out`; the next rises in from `y: 40%` to rest over `dur.slow` with `ease.out`. Both share the
grid cell, so they overlap briefly — the blur on the outgoing word hides the crossover. Multi-word
phrases move word by word, `stagger.base` apart (capped so the last word starts within 400ms).
Never per letter.

**Pausing.** The cycle stops when:

- `paused` is `true` (the WCAG 2.2.2 control — wire it to a visible Pause button);
- the pointer is over it (hover-capable devices only);
- focus is inside it or inside its nearest focusable ancestor (e.g. the link or button it sits in);
- it is offscreen (IntersectionObserver) or the tab is hidden (`visibilitychange`);
- reduced motion is on, or there is only one word.

Resuming waits a full `interval` before the next flip, so a word is never cut short.

**Patterns.** Text (§4: words, not letters; no width animation); crossfade with blur (§3);
constant motion pauses offscreen/hidden (§4). Tokens: `dur.slow`, `exitDur`, `ease.out`,
`stagger.base`, `distance.crossfadeBlur`, `dur.fast` (reduced motion).

### API

```tsx
<h2>
  A notebook for <FlipText words={["meetings", "manuscripts", "lesson plans"]} paused={paused} />
</h2>
```

| Prop | Type | Notes |
|---|---|---|
| `words` | `string[]` | Words or short phrases, shown in order and looped. |
| `interval` | `number` | Milliseconds each word stays. Default `FLIP_INTERVAL` (2600). |
| `paused` | `boolean` | Stop on the current word. Default `false`. |
| `srLabel` | `string` | Text read by screen readers. Default: the words joined with ", ". |
| `align` | `"start" \| "center" \| "end"` | Where shorter words sit inside the reserved width. Default `start`. |
| `className`, rest | | Spread on the root `span`. |

### Edge cases

- **Empty list:** renders an empty span; no timer.
- **One word:** static, no timer.
- **Long phrases:** the visual layer is `nowrap`; the reserved width is the widest phrase. Keep
  phrases short — a phrase wider than the line overflows rather than reflowing mid-flip.
- **`words` changes:** the index wraps to the new length; a changed word at the same index flips in.
- **Fast repeated input** (toggling `paused`, hover in/out): the timer restarts cleanly; exiting
  words keep animating from where they are, never duplicated in the accessible text.
- **Resize / font load:** width comes from the invisible stack in CSS, so it follows automatically.
- **RTL:** the grid aligns to `start`, which follows text direction.
- **SSR:** the first word renders in its final state (`initial={false}`); the timer starts in an
  effect after hydration.

### Accessibility

The visual layer is `aria-hidden`. A visually-hidden span holds one stable sentence fragment
(`srLabel`, default "meetings, manuscripts, lesson plans"), so screen readers hear the whole idea
once instead of a word that changes under them. Nothing is announced on flips.

The rotation is auto-playing motion that can run longer than 5 seconds, so WCAG 2.2.2 applies:
pass `paused` from a visible Pause/Play button (the demo does), and the component also pauses on
hover and focus.

**Reduced motion:** no cycling and no movement. The first word shows, static and readable; if
`words` itself changes, the new word crossfades in at `dur.fast`.

### Acceptance checks

1. The accessible text is the full list once; the visual layer is `aria-hidden`. *(unit)*
2. Every word is stacked invisibly in the visual layer, so width is reserved for the widest. *(unit)*
3. After `interval` ms the current word advances, and it loops back to the first. *(unit)*
4. `paused`, hover and focus inside a wrapping link all stop the cycle; leaving resumes it. *(unit)*
5. A hidden tab stops the cycle. *(unit)*
6. Reduced motion shows the first word and never advances. *(unit + e2e)*
7. Keyboard: Tab to the demo's Pause button, press it, and the word stays put. *(e2e)*

## Notes

- Animates `transform`, `opacity` and a 2px `filter: blur` on the outgoing word only.
- Perf: one React render per flip (plus pause-state changes); nothing per frame.
- Proposed tokens: `FLIP_INTERVAL` (2600ms dwell for rotating words) and the 40% word travel.
