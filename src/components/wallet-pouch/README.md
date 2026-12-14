# WalletPouch

A wallet whose cards are tucked into a pouch; reach for it and they rise out, fanned.

## Spec

**At rest.** A soft pouch showing the total balance and "Wallet · 3 accounts", with the cards' top
edges peeking above it (`block.pouchPeek` per step) and a stitched hairline along its top edge.

**Open** (hover on fine pointers, or the chevron toggle anywhere): the cards rise on `spring.soft`
(`block.pouchRise` per step, front card first, `stagger.tight`) and fan by `block.pouchFan`. Each
card's top strip shows name, last four and balance. Picking a card lifts it a little more
(`block.pouchLift`) and rolls the pouch's figure to that account; picking it again returns to the
total. Tucking the cards away with the toggle holds until the pointer leaves, so hover can't reopen
it under your cursor.

### API

| Prop | Type | Notes |
|---|---|---|
| `accounts` | `{ id, name, balance, last4? }[]` | Back to front. |
| `label` | `string` | Default "Wallet". |
| `value` / `defaultValue` / `onValueChange` | `string \| null` | Selected account; `null` is the total. |
| `currency` / `locale` | `string` | |

### Edge cases

Many accounts stack tighter (rise shrinks past four). The frame reserves the open height, so opening
never shifts the page (CLS 0). Long names truncate.

### Accessibility

Toggle has `aria-expanded`/`aria-controls`; closed cards are `inert`. Cards follow the toggle in DOM
order and are `aria-pressed` toggle buttons. Escape closes and returns focus to the toggle.
**Reduced motion:** cards don't travel; they fade in at their open places.

### Acceptance checks

1. Shows the total; cards unreachable while closed. *(unit)*
2. Toggle opens; picking a card shows its balance; picking again returns to the total. *(unit)*
3. Escape closes and returns focus. *(unit)*
4. Mouse: hover opens; tucking away holds until the pointer leaves. *(unit)*
5. Keyboard walkthrough in a browser. *(e2e)*
