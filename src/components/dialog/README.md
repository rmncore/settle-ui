# Dialog

A centred modal that settles in from a hair smaller, over a scrim.

## Spec

Panel enters from `scale.enter` and 8px low over `dur.slow` / `ease.out`; exits in `exitDur(dur.base)`. Scrim fades
over `dur.base`. No bounce: dialogs should feel solid. `role="alertdialog"` drops the scrim dismiss and close button.

**Patterns.** Dialogs scale from centre (§4). Tokens: `scale.enter`, `distance.tooltipOffset`, `dur.base|slow`, `exitDur`, `ease.out`.

### API

`<Dialog title description? trigger?={(props) => <Button {...props} />} actions?={(close) => …} open? defaultOpen? onOpenChange? role? className?>body</Dialog>`

### Accessibility

`aria-modal`, labelled by the title and described by the description; focus trapped, page `inert`, scroll locked,
Escape closes, focus returns to the trigger (shared `useModalLayer`).
**Reduced motion:** fades only.

### Acceptance checks

1. Labelled modal with focus inside; Escape closes and returns focus. *(unit)*
2. Actions receive `close`; alertdialog has no close button. *(unit)*
