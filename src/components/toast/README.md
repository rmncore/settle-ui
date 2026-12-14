# Toast

Notifications that stack with the newest in front, fan out when you reach for them, and can be
swiped away. Undo toasts show a quiet countdown.

## Spec

**At rest.** Bottom-right (or bottom-centre). The newest toast is a `--su-surface` card
(`--su-radius-lg`, hairline, `--su-shadow-md`) with a title, optional description, optional action
and a close button. Older toasts tuck behind: each step back rises `toastTokens.peek` px and loses
`toastTokens.scaleStep` scale, its content faded out. Only `toastTokens.visible` are drawn; the rest
wait (inert) until there's room.

**Arriving.** Rises 24px from below and fades in; the stack behind steps back on `spring.layout`.
**Fanned out.** Hovering or focusing the stack spreads it into a list (`toastTokens.gap`), every
toast's content visible, on the same spring. A pseudo-element bridges the gaps so the pointer can
travel between toasts without collapsing the stack.
**Leaving.** On timeout or close: fades and shrinks to `scale.enter` in `exitDur(dur.slow)`. On swipe:
leaves sideways in the swipe's direction.

**Time.** `toastTokens.duration` (or `durationAction` with an action). Every timer pauses while the
stack is hovered, focused, pressed, or the tab is hidden, and resumes with the time that was left.
Action toasts draw a 1px countdown line (`scaleX`, linear) along the bottom.

**Swipe.** Horizontal drag with elastic follow; release dismisses on velocity first
(`gesture.flingVelocity`), distance second (`gesture.dismissDistance` × width), else springs home.

**Patterns.** Stacked toasts (§10), drag/fling (§4), asymmetric timing. Tokens: `toastTokens.*`,
`spring.layout`, `dur.fast|base|slow`, `exitDur`, `scale.enter`, `gesture.*`, `ease.out|standard`.

### API

```tsx
<Toaster />                       // once, near the root
toast({ title: "Message archived", action: { label: "Undo", onClick: restore } });
toast({ id: "upload", title: "Uploaded" }); // same id replaces in place
toast.dismiss(id);                 // or toast.dismiss() for all
```

| `toast()` option | Type | Notes |
|---|---|---|
| `title` | `ReactNode` | Required. |
| `description` | `ReactNode` | |
| `action` | `{ label, onClick }` | Runs, then dismisses. |
| `duration` | `number` (s) | `Infinity` stays until dismissed. |
| `id` | `string` | Reuse to replace (restarts the clock). |
| `announcement` | `string` | Screen-reader text when title/description aren't strings. |

| `Toaster` prop | Notes |
|---|---|
| `position` | `"bottom-right"` (default) or `"bottom-center"`. |
| `label` / `dismissLabel` | Landmark name / close-button name. |
| `className`, rest | On the `section`. It is `fixed`; pass `absolute` to contain it in a demo frame. |

### Edge cases

- **Many toasts:** only three drawn collapsed; all reachable when fanned out.
- **Tall toasts:** the fanned-out layout uses each toast's measured height (`ResizeObserver`).
- **Rapid toasts:** the stack retargets on the spring; nothing restarts from zero.
- **Swipe then hover:** a swiped toast leaves even if the stack is paused.
- **SSR:** empty server snapshot; toasts only exist client-side.
- **Multiple Toasters:** they share one store, so mount one.

### Accessibility

A `section` landmark ("Notifications") with one persistent `role="status"` live region announcing the
newest toast (newly inserted live regions aren't announced reliably). Toasts are focusable; Escape
dismisses the focused one; each has a named close button; F8 jumps to the newest. Hover/focus pause
timers (WCAG 2.2.1). Hidden stacked toasts are `inert`.

**Reduced motion:** no rise, no scale, no swipe; toasts fade in/out at `dur.fast`; collapsed toasts
sit exactly behind the front one; the countdown line is hidden (the timer still runs and pauses).

### Acceptance checks

1. Landmark + single live region announcing the newest toast. *(unit)*
2. Newest is in front (depth 0). *(unit)*
3. Auto-dismiss after `duration`. *(unit)*
4. Hover pauses; leaving resumes with the remaining time only. *(unit)*
5. Action runs then dismisses; close button and Escape dismiss. *(unit)*
6. Same id replaces in place. *(unit)*
7. Beyond three, collapsed toasts are inert. *(unit)*
8. Swipe with a fast flick dismisses; a slow short drag springs back. *(e2e, @timing)*
