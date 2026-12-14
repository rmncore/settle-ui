# Checkbox

A checkbox whose mark draws itself along its stroke, and retracts faster than it draws.

## Spec

**At rest.** A 20px rounded square (`--su-radius-sm` − 2px) with a firm hairline on `--su-surface`.
Checked: filled `--su-accent` with an `--su-accent-fg` tick. Indeterminate: same fill with a dash.

**On change.** Fill and border cross over at `dur.fast` / `ease.standard`. The tick draws via
`pathLength` 0→1 over `dur.base` / `ease.out`; unchecking retracts it over `exitDur(dur.fast)`, so the
box answers immediately. Press scales to `scale.press`. Switching between tick and dash crossfades
by redrawing.

**Patterns.** Press (§4), inline success (§10). Tokens: `dur.instant|fast|base`, `exitDur`,
`ease.out|standard`, `scale.press`.

### API

```tsx
<label className="flex items-center gap-3">
  <Checkbox defaultChecked onCheckedChange={setReceipts} /> Email me receipts
</label>
```

| Prop | Type | Notes |
|---|---|---|
| `checked` / `defaultChecked` | `boolean \| "indeterminate"` | Controlled / uncontrolled. |
| `onCheckedChange` | `(checked: boolean) => void` | Indeterminate → `true` on click. |
| `disabled` | `boolean` | |
| `className`, rest | | On the `button`. Name it with a `<label>` or `aria-label`. |

### Edge cases

- **Rapid toggling:** the drawing path retargets from its current length; one mark at a time.
- **Indeterminate parent:** clicking checks it (the common "select all" behaviour).
- **Forms:** it is a button, not an `<input>`; mirror the value into a hidden input if a native form
  post is needed.
- **SSR:** first render shows the final mark (`initial={false}`).

### Accessibility

`role="checkbox"` with `aria-checked` true / false / mixed; Space toggles (native button behaviour).
Labels work by wrapping or `htmlFor`. `:focus-visible` ring. 44px hit area.

**Reduced motion:** the mark fades in at `dur.fast` instead of drawing; no press scale.

### Acceptance checks

1. Named by its label; `aria-checked="false"` and no mark at rest. *(unit)*
2. Click, Space and clicking the label toggle; `onCheckedChange` fires each time. *(unit)*
3. Checked shows the tick; indeterminate reports `mixed`. *(unit)*
4. Clicking indeterminate checks. *(unit)*
5. Controlled without updates: unchanged. *(unit)*
6. Reduced motion: the tick is fully visible immediately after checking. *(e2e)*
