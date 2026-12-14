# Alert

An inline message: calm surface, monochrome icon, optional actions and dismiss.

## Spec

`--su-surface` card with a hairline (firmer for warning/error), a 16px line icon (accent only for
success), title, text and actions. Dismissing fades it and settles it to `scale.enter` over
`exitDur(dur.base)`, then `onDismiss` fires so you can remove it.

**Patterns.** Quiet by default (§2.6). Tokens: `scale.enter`, `dur.fast|base`, `exitDur`, `ease.out`.

### API

`<Alert tone="info" | "success" | "warning" | "error" title="…" action={…} onDismiss?>text</Alert>`; rest on the root.

### Edge cases

Content below moves up once the alert has left (it doesn't animate siblings). Long text wraps.

### Accessibility

`warning`/`error` use `role="alert"`; `info`/`success` use `role="status"`. Icons are decorative; the
dismiss button is named.
**Reduced motion:** fades only.

### Acceptance checks

1. Correct live-region role per tone. *(unit)*
2. Dismiss leaves, then calls `onDismiss`. *(unit)*
3. No dismiss button without `onDismiss`. *(unit)*
