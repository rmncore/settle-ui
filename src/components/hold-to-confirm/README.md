# HoldToConfirm

A button for destructive or irreversible actions: press and hold to confirm, let go to cancel.

## Spec

**At rest.** A pill button on `--su-surface` with a hairline `--su-border` and `--su-fg` label.

**Holding.** The button presses to `scale.press` (`dur.instant`, `ease.out`). An inverted layer
(`--su-fg` background, `--su-bg` label) wipes across from the inline-start edge, **linearly** over
`dur.hold` (2s). Because the inverted layer carries its own copy of the label, the text changes colour
exactly where the wipe passes — the label reads as one piece throughout.

**Released early.** The wipe drains back from wherever it is in `dur.base` with `ease.out` (fast
release, slow fill: asymmetric timing). Re-pressing mid-drain resumes from the current position;
remaining fill time is proportional.

**Confirmed.** `onConfirm` fires once. The label crossfades to `confirmedLabel` (outgoing layer blurs
`distance.crossfadeBlur`), the inverted layer stays full, and after `resetAfter` ms the control
returns to rest.

**Patterns.** Press (§4); asymmetric timing (§3). Tokens: `dur.hold`, `dur.base`, `dur.instant`,
`dur.fast`, `ease.out`, `scale.press`, `distance.crossfadeBlur`.

### API

```tsx
<HoldToConfirm onConfirm={deleteProject} confirmedLabel="Deleted">Hold to delete</HoldToConfirm>
```

| Prop | Type | Notes |
|---|---|---|
| `onConfirm` | `() => void` | Called once when the hold completes. |
| `children` | `ReactNode` | Idle label. |
| `confirmedLabel` | `ReactNode` | Label after confirming. Default `"Done"`. |
| `holdDuration` | `number` | Seconds to hold. Default `dur.hold`. |
| `resetAfter` | `number \| null` | ms before returning to rest; `null` stays confirmed. Default `2000`. |
| `disabled` | `boolean` | |
| `className`, rest | | Spread on the `button`. |

### Edge cases

- **Leaving the button while holding** (pointer leave / cancel / blur) cancels like a release.
- **Secondary buttons, extra touch points, key auto-repeat:** ignored.
- **Long-press menus on touch:** suppressed (`contextmenu` prevented, callout disabled).
- **Fast press-release spam:** every press/release retargets the same motion value; no queue, no
  double confirm (confirmation is guarded).
- **Long labels:** both labels sit in one grid cell, so the button is as wide as the wider label and
  never resizes on confirm.
- **RTL:** the wipe starts from the inline-start (right) edge.
- **SSR:** renders the idle button; nothing animates until pressed.

### Accessibility

A native `button`. Keyboard: hold Space or Enter. A visually-hidden hint ("Press and hold to
confirm") is linked with `aria-describedby`. On confirm, a `role="status"` region announces the
confirmed label. A plain click does nothing, by design.

**Reduced motion:** no press scale and no wipe; the inverted layer fades in with the hold progress
(opacity only), so progress is still visible. Confirm/reset crossfade at `dur.fast` without blur.

### Acceptance checks

1. A quick click does not call `onConfirm`. *(unit)*
2. Holding Space for the full duration calls `onConfirm` exactly once. *(unit)*
3. Releasing early cancels: `onConfirm` is not called and progress returns to 0. *(unit)*
4. After confirming, `role="status"` contains the confirmed label. *(unit)*
5. Holding does not re-render React per frame (render count stays flat). *(unit)*
6. Reduced motion: the fill uses opacity, not clip-path. *(unit)*
7. Keyboard-only: Tab to the button, hold Space, it confirms; focus stays on the button. *(e2e)*

## Notes

- Animates `transform` (press), `clip-path` (wipe — justified: the two-tone label needs a crisp edge
  that `scaleX` on a fill layer can't give without distorting text) and `opacity`.
- Perf: progress lives in a motion value; React renders only on confirm and reset.
- Screen-reader double-tap sends a click, not a hold. VoiceOver/TalkBack users can use their
  "double-tap and hold" pass-through gesture. If your audience needs a single-tap path, pair this
  with a standard confirmation dialog.
