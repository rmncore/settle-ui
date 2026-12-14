# WalletCard

A payment card you can pick up: it leans toward the pointer, turns over for details and hides its balance.

## Spec

**At rest.** An ink card (`--su-fg` on `--su-bg`) at the ID-1 ratio: account name and kind, the
balance, holder and last four digits. Under it, two quiet buttons: "Hide balance" and "Card details".

**Motion.**
- *Tilt:* on fine pointers the card leans toward the cursor through `useSpring(follow.soft)`, clamped
  to `gesture.maxTilt` (±8°), and settles back on leave. Perspective is `block.perspective`.
- *Flip:* "Card details" turns it over on `rotateY` with `spring.layout`; interrupting mid-turn
  retargets. The hidden face is `inert`.
- *Hide balance:* the amount crossfades to dots with a 4px blur on the outgoing layer.

**The full card number is never passed in.** The back shows masked groups and the last four.

### API

`name`, `balance`, `currency`, `locale`, `holder`, `last4`, `expiry?`, `kind?`, plus
`hidden`/`defaultHidden`/`onHiddenChange` and `flipped`/`defaultFlipped`/`onFlippedChange`.

### Edge cases

Long holder names truncate; long balances scale with `clamp()`; touch devices skip the tilt; SSR
renders the front, untilted.

### Accessibility

`section` named "Everyday card ending 4821". Buttons have visible text that names the next action.
The face not showing is `inert`. **Reduced motion:** no tilt; the flip becomes a crossfade between
faces; the balance swap has no blur.

### Acceptance checks

1. Labelled region with balance and last four. *(unit)*
2. Hide/show balance with "Balance hidden" for screen readers. *(unit)*
3. Turning over makes the back reachable and the front inert. *(unit)*
4. Controlled `flipped` is respected. *(unit)*
5. Reduced motion: no 3D rotation on the flipper. *(e2e)*
