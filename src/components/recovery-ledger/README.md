# Recovery Ledger

A recycle bin that shows what is left of each item's grace period. Restored rows slide back toward
where they came from, purged rows simply fade, and deleting for good always takes a second,
deliberate press.

## Spec

**At rest.** A titled card ("Recently deleted", with "Items are deleted for good after 30 days").
Each row: the item name, a meta line ("Spreadsheet · Deleted by Maya Chen · 2 days ago"), a quiet
Restore button and an optional Delete button. Under them, a thin retention bar (`scaleX` = days left
/ retention, static) and "28 days left" in tabular figures. At `urgentDays` or fewer, the bar and
count switch to the accent.

**Restore.** The row slides `activity.restoreSlide` px toward the start edge and fades
(`exitDur(dur.base)`): it is going back. The rows below close the gap (`layout="position"`,
`spring.layout`).

**Delete for good.** The first press turns the button solid with "Delete forever?" (crossfade,
`dur.fast`); a second press purges. Blur or Escape cancels. A purged row fades and settles to
`scale.enter` in place: it is not going anywhere.

**Restore all.** Rows leave from the bottom up (`stagger.base`, capped at `stagger.cap`).

**Patterns.** Physically honest exits (§2.2), choreographed stagger, layout. Tokens:
`activity.restoreSlide`, `dur.*`, `ease.out`, `scale.enter`, `spring.layout`, `stagger.*`.

### API

```tsx
<RecoveryLedger entries={bin} onRestore={restore} onPurge={purge} onRestoreAll={restoreAll} />
```

| Prop | Type | Notes |
|---|---|---|
| `entries` | `LedgerEntry[]` | `{ id, name, kind?, deletedBy?, deletedAt, daysLeft }`; remove to animate out. |
| `onRestore` / `onPurge` / `onRestoreAll` | | Purge and Restore all are optional. |
| `retentionDays` / `urgentDays` | `number` | Defaults 30 and 3. |
| `title` | `ReactNode` | Default "Recently deleted". |
| `className`, rest | | Spread on the root `section`. |

### Edge cases

- **Empty:** "Nothing here. Deleted items appear for 30 days."
- **One item:** no "Restore all".
- **0 days left:** "Deletes today", full accent.
- **Double clicks:** buttons disable once pressed; no double callbacks.
- **RTL:** restored rows travel toward the right (the start edge); bars fill from the right.
- **SSR:** rows and bars render at rest.

### Accessibility

`section` labelled by its heading; a real `ul`. Buttons are named "Restore Q3 forecast.xlsx" and
"Delete Q3 forecast.xlsx for good" (then "Confirm: …"). After a row leaves, focus moves to the next
row's Restore button. A status region announces "Restored …" or "Deleted … for good".

**Reduced motion:** no slide or scale; rows fade out at `dur.fast`.

### Acceptance checks

1. Rows show meta, days left, and accent styling at or below `urgentDays`. *(unit)*
2. Restore calls `onRestore(id)`, announces it and moves focus to the next row. *(unit)*
3. Delete needs two presses; Escape cancels the first. *(unit)*
4. Restore all calls `onRestoreAll` and is hidden with one item. *(unit)*
5. Empty state. *(unit)*
6. Reduced motion: no transforms on exit. *(e2e)*
