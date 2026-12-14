# Button

The library's base button: four weights, three sizes, and a loading state that never changes its width.

## Spec

**At rest.** A pill. `primary` is `--su-fg` on `--su-bg` (ink on paper), `accent` uses `--su-accent`,
`secondary` is a raised `--su-surface` with a hairline border, `ghost` has no fill until hovered.
Optional leading `icon` and trailing `iconEnd`.

**Press.** Scales to `scale.press` for `dur.instant` / `ease.out`, releases on pointer up.
**Hover** (fine pointers only). Fill shifts at `dur.fast` / `ease.standard`; `iconEnd` nudges forward
by `distance.nudge` (mirrored in RTL).

**Loading.** With a leading icon, the icon crossfades into a spinner (opacity + `scale.enter`,
`dur.base` in, `exitDur` out). Without one, the label fades to 0 in place and the spinner appears
over it, so the button keeps its width. The spinner turns linearly once per `cycle.spin`.

**Patterns.** Press and hover (§4). Tokens: `scale.press`, `scale.enter`, `dur.instant|fast|base`,
`exitDur`, `ease.out|standard`, `cycle.spin`, `distance.nudge`.

### API

```tsx
<Button variant="accent" icon={<UploadIcon />} loading={saving} loadingLabel="Uploading">
  Upload
</Button>
```

| Prop | Type | Notes |
|---|---|---|
| `variant` | `"primary" \| "accent" \| "secondary" \| "ghost"` | Default `primary`. |
| `size` | `"sm" \| "md" \| "lg"` | 36 / 44 / 52px; `sm` keeps a 44px hit area. |
| `loading` | `boolean` | Spinner, `aria-busy`, clicks blocked, focus kept. |
| `loadingLabel` | `string` | Announced while loading. Default "Loading". |
| `icon`, `iconEnd` | `ReactNode` | Decorative icons. |
| `ref`, `className`, rest | | On the `button`. `type` defaults to `"button"`. |

`Spinner` is exported for reuse; it inherits the text colour.

### Edge cases

- **Long labels:** no wrapping (`whitespace-nowrap`); constrain width from outside if needed.
- **Fast toggling of `loading`:** crossfades retarget from their current opacity; no stacking.
- **Disabled vs loading:** `disabled` removes it from the tab order; `loading` deliberately doesn't.
- **SSR:** first render is the final state (no enter animation, `initial={false}`).

### Accessibility

Native `button`. Loading sets `aria-busy` and `aria-disabled` and announces `loadingLabel` through a
`role="status"` region placed *outside* the button, so the button's name stays its label.
Focus ring via `:focus-visible`. Hit area ≥ 44px at every size.

**Reduced motion:** no press scale, no nudge, spinner static; crossfades are opacity-only at `dur.fast`.

### Acceptance checks

1. Renders `type="button"` with its label as the accessible name. *(unit)*
2. Loading keeps focusability and name, blocks `onClick`, sets `aria-busy`, announces the label. *(unit)*
3. Leading icon swaps for the spinner while loading. *(unit)*
4. Reduced motion: the spinner does not spin. *(unit)*
5. The button's width is identical before and during loading. *(e2e)*
6. Keyboard: Tab reaches it with a visible ring; Enter activates. *(e2e)*

## Notes

Only `transform` and `opacity` animate (colour on hover). No per-frame React renders.

## Design-system exceptions

- The `Spinner` turns only while `loading`, and every caller passes `spinning={!reduced}`.
