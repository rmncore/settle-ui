# SplitShowcase

A feature list that scrolls past a pinned picture: as each feature reaches the middle of the screen,
the picture beside it changes to match.

## Spec

**At rest (wide).** Two columns. One column is an ordered list of features — a heading and a short
paragraph each, every item at least ~70% of the viewport tall so only one sits on the middle line at a
time. The other column holds a stage that is `position: sticky` at the top and one viewport tall
(`100svh` by default, so mobile toolbars never cause a jump); the active feature's media sits centred
in it. The active feature reads at full opacity; the others are subdued (`SUBDUED_OPACITY`, see notes).

**Scrolling.** A feature becomes active when it crosses the viewport's middle line (one
`IntersectionObserver` with a thin band at 50%). Between features the last active one stays active,
so the stage never goes empty. On change:

- the incoming media fades in and grows from `scale.enter` to 1 (`dur.slow`, `ease.out`);
- the outgoing media fades out and blurs `distance.crossfadeBlur` px (`exitDur(dur.slow)`,
  `ease.out`) to hide the overlap; it keeps its scale, then resets to `scale.enter` invisibly once
  transparent, ready for its next entrance;
- feature text crosses between subdued and full opacity with a CSS transition (`--su-dur-base`,
  `ease-su-standard`).

Every media layer stays mounted and is retargeted from wherever it is, so fast scrolling back and
forth never queues or restarts a transition.

**Narrow (component narrower than 42rem, via a container query).** It stacks: each feature shows its
own media inline above its text; no stage, no sticky, no subdued text.

**Patterns.** Scroll (§4, sticky stage at `svh`), crossfade with blur (§3). Tokens: `scale.enter`,
`distance.crossfadeBlur`, `dur.slow`, `dur.fast`, `ease.out`, `exitDur`.

### API

```tsx
<SplitShowcase.Root aria-label="What's new in Field Notes">
  <SplitShowcase.Item title="Offline maps" body="Download a region once…" media={<MapArt />} />
  <SplitShowcase.Item title="Trail notes" body="Pin a note…" media={<NoteArt />} alt="A pinned note" />
</SplitShowcase.Root>
```

| Prop (Root) | Type | Notes |
|---|---|---|
| `children` | `SplitShowcase.Item` elements | Must be direct children (the stage reads their `media`). |
| `onActiveChange` | `(index: number) => void` | Fires when the active feature changes. |
| `mediaSide` | `"start" \| "end"` | Stage column side on wide layouts. Default `end`. |
| `headingLevel` | `2 \| 3 \| 4` | Heading level of item titles. Default `3`. |
| `scrollContainer` | `RefObject<HTMLElement \| null>` | Scrolling ancestor if not the page (e.g. a fixed-height preview). |
| `className`, rest | | Spread on the root `div`. |

| Prop (Item) | Type | Notes |
|---|---|---|
| `title` | `ReactNode` | Feature heading. |
| `body` | `ReactNode` | Supporting paragraph. |
| `media` | `ReactNode` | Picture, illustration or video. |
| `alt` | `string` | If the media carries meaning, its description. Without it media is `aria-hidden`. |
| `className`, rest | | Spread on the `li`. |

The stage height and the item height follow `--su-split-viewport` (default `100svh`); set it when the
showcase scrolls inside a container, e.g. `className="[--su-split-viewport:22rem]"`.

### Edge cases

- **One item:** it is active; nothing swaps.
- **Many items:** layers are stacked in one grid cell; only opacity/transform/filter change, so cost
  doesn't grow with scrolling.
- **Media of different sizes:** the stage cell sizes to the largest layer; each layer is centred.
- **Long text:** items grow; the observer works on the whole item box.
- **Fast scrolling / flings:** only the active index changes (one React render per change); layer
  animations retarget mid-flight.
- **Before the first item / after the last:** first / last item stays active.
- **Resize across the breakpoint:** pure CSS (container query), no JS layout switch.
- **RTL:** columns follow logical order; `mediaSide` is logical.
- **SSR / no JS:** first item's media on the stage, every item at full opacity (subduing starts after
  hydration).
- **Keyboard focus inside an item** (e.g. a link in `body`) makes it active, even if the browser only
  scrolled it partly into view.

### Accessibility

An ordered list (`aria-label` on the root recommended) of headings with text, in reading order. The
stage is `aria-hidden` unless items carry `alt`; then only the active layer is exposed as
`role="img"` with that label. Inline (narrow) media follow the same rule. Nothing is focusable that
wasn't already.

**Reduced motion:** no scale, no blur; the media swap is an opacity crossfade at `dur.fast`. The
sticky stage stays (it is layout, not animation) and text still subdues, at `--su-dur-fast`.

### Acceptance checks

1. Renders an ordered list of items with headings at `headingLevel`. *(unit)*
2. First item is active on first render; SSR output has no subdued items. *(unit)*
3. When an item crosses the middle line it becomes active, `onActiveChange` fires once, and the
   stage exposes only that item's layer as active. *(unit, IntersectionObserver driven manually)*
4. Focus inside an item activates it. *(unit)*
5. Stage is `aria-hidden` without `alt`; with `alt`, exactly one `role="img"` (the active layer). *(unit)*
6. Reduced motion: layers carry no scale or blur. *(unit)*
7. Scrolling the demo page swaps the active feature in order and back. *(e2e)*
8. Narrow viewport: no sticky stage, every item shows its media inline. *(e2e)*

## Notes

- Animates `opacity`, `transform` and `filter: blur()` (the 2px crossfade blur from §3) on the media
  layers, and `opacity` on text. The active index is the only React state; no per-frame renders.
- `SUBDUED_OPACITY = 0.32` is a local constant: `opacity.dim` (0.18) is tuned for unread words that
  are about to light up; whole paragraphs need to stay legible as context. Proposed token:
  `opacity.subdued`.
