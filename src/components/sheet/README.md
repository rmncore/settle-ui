# Sheet

A modal panel that slides in from an edge on the drawer curve and can be dragged back out.

## Spec

**At rest (open).** A `--su-surface` panel against a `--su-scrim` backdrop. Bottom/top sheets span the
width (max height `100svh − 3rem`, `--su-radius-xl` on the inner edge, a grab handle); side sheets are
up to 26rem wide.

**Opening / closing.** The panel slides from its edge (`ease.drawer`, `dur.slow`; closing in
`exitDur(dur.slow)`), the scrim fades on the same curve.

**Drag.** Grab anywhere except inputs (or `[data-sheet-no-drag]`), or inside `Sheet.Body` only when
it's scrolled to the top. The panel follows 1:1 toward its edge and with `gesture.rubberBand`
resistance the other way; the scrim lightens as it's pulled. Release dismisses on velocity first
(`gesture.flingVelocity`), distance second (`gesture.dismissDistance` of its size), else springs back.

**Patterns.** Sheets slide from their edge (§2), drag/fling (§4), overlays (§6). Tokens:
`ease.drawer`, `dur.fast|slow`, `exitDur`, `gesture.*`.

### API

```tsx
<Sheet.Root>
  <Sheet.Trigger className="…">Filters</Sheet.Trigger>
  <Sheet.Content side="bottom">
    <Sheet.Title>Filters</Sheet.Title>
    <Sheet.Description>Narrow down 128 products.</Sheet.Description>
    <Sheet.Body>…</Sheet.Body>
    <Sheet.Close className="…">Done</Sheet.Close>
  </Sheet.Content>
</Sheet.Root>
```

| Part | Props |
|---|---|
| `Root` | `open` / `defaultOpen` / `onOpenChange`. |
| `Trigger`, `Close` | Unstyled buttons; rest props pass through. |
| `Content` | `side` (`bottom` default, `top`, `left`, `right`), `handle`, rest on the dialog panel. |
| `Title`, `Description` | Name and describe the dialog. |
| `Body` | Scrollable region that doesn't steal drags while scrolled. |

### Edge cases

- **Long content:** put it in `Sheet.Body`; it scrolls with `overscroll-behavior: contain`.
- **Drag from an input / mid-scroll:** doesn't start a drag.
- **Rapid open/close:** enter and exit retarget from where the panel is.
- **Mobile toolbars:** heights use `svh`; bottom sheets pad for the safe area.
- **RTL:** `left`/`right` are physical sides.
- **SSR:** nothing is rendered until hydrated (portal).

### Accessibility

`role="dialog"`, `aria-modal`, named by `Title`, described by `Description`. Focus moves inside
(`[data-autofocus]` or the first focusable element) and Tab wraps; Escape and the scrim close; the
rest of the page is `inert` and doesn't scroll; focus returns to the trigger. The trigger reports
`aria-haspopup="dialog"` and `aria-expanded`.

**Reduced motion:** no slide and no drag; the panel and scrim fade at `dur.fast`.

### Acceptance checks

1. Closed at first; trigger has `aria-haspopup` and `aria-expanded`. *(unit)*
2. Opens a named, described modal dialog; focus inside; page inert. *(unit)*
3. Escape closes, removes inert, returns focus to the trigger. *(unit)*
4. Tab and Shift+Tab wrap inside. *(unit)*
5. Close and the scrim close it. *(unit)*
6. Controlled: stays open until the parent changes `open`. *(unit)*
7. A fast downward flick on the handle closes it; a short slow drag springs back. *(e2e, @timing)*
8. Reduced motion: no transform on the panel when open. *(e2e)*
