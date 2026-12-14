# SessionList

Where you're signed in, with a calm way to sign other devices out. Removed rows fold away and the
rest close the gap.

## Spec

**At rest.** A titled card listing sessions: a device glyph, "Chrome on Windows 11", then
"Mumbai, India · 192.0.2.148 · Active now". The current device is marked "This device" and has no
sign-out button. A session flagged as a new location carries a small "New location" tag in
`--su-accent`. Each other row has a quiet "Sign out" button; the header has "Sign out all others".

**Signing out one.** The row fades and settles (`opacity` → 0, `scale.enter`, `exitDur(dur.base)`);
rows below slide up into the space (`layout`, `spring.layout`). Nothing jumps.

**Signing out all others.** Rows leave one after another from the bottom up (`stagger.base`, capped
so the last leaves within ~400ms), the current device stays.

**Patterns.** Layout (§4), choreographed exits (§3 stagger). Tokens: `spring.layout`, `dur.base`,
`dur.fast`, `ease.out`, `exitDur`, `scale.enter`, `stagger.base`.

### API

```tsx
<SessionList sessions={sessions} onSignOut={(id) => remove(id)} onSignOutOthers={removeOthers} />
```

| Prop | Type | Notes |
|---|---|---|
| `sessions` | `Session[]` | Controlled list; remove items to animate them out. |
| `onSignOut` | `(id: string) => void` | User asked to sign one session out. |
| `onSignOutOthers` | `() => void` | User asked to sign out every non-current session. |
| `title` | `ReactNode` | Card title. Default "Active sessions". |
| `className`, rest | | Spread on the root `section`. |

`Session`: `{ id, device: "desktop" \| "laptop" \| "phone" \| "tablet", name, location, address?, lastActive, current?, newLocation? }`.

### Edge cases

- **Only the current session:** "Sign out all others" is hidden; a one-line note says no other
  devices are signed in.
- **Long names/locations:** truncate with an ellipsis; full text stays in the accessible name.
- **Rapid clicks:** each button removes its own row; layout retargets; no double calls for one row
  (button disabled once pressed until the list updates).
- **SSR:** renders the list at rest.

### Accessibility

`section` labelled by its title; a real `ul`. Each sign-out button is named "Sign out Chrome on
Windows 11". After a row is removed, focus moves to the next row's button (or the previous one, or
the list when none remain) instead of falling to the page. A `role="status"` region announces
"Signed out Chrome on Windows 11".

**Reduced motion:** no slide or scale; rows fade out at `dur.fast` and the list closes instantly.

### Acceptance checks

1. Current session shows "This device" and has no sign-out button. *(unit)*
2. Sign-out buttons are named after their session and call `onSignOut(id)` once. *(unit)*
3. After removal, focus moves to the next session's button. *(unit)*
4. The status region announces the signed-out session. *(unit)*
5. "Sign out all others" calls `onSignOutOthers` and is hidden when alone. *(unit)*
6. Reduced motion: no transforms on removal. *(e2e)*

## Notes

- Animates `transform` and `opacity`; layout animations are transform-based.
