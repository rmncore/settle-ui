# Tabs

Tabs with an underline that glides to the active tab, a hover surface that follows the pointer, and
panels that slide in from the side you moved toward.

## Spec

**At rest.** A row of text tabs on a hairline. The active tab reads `--su-fg` with a 2px `--su-fg`
underline; others are `--su-muted`.

**Hover** (fine pointer only). A soft `--su-border` surface appears under the hovered tab and glides
between tabs as the pointer moves (`layoutId`, `spring.snappy`), fading out when the pointer leaves.

**On change.** The underline glides to the new tab (`spring.snappy`). The outgoing panel hides at
once; the incoming panel fades in and slides `distance.tabSlide` px from the direction of travel over
`dur.base` / `ease.out`. Hiding first means height changes once, at the start, and panels never overlap.

**Patterns.** Layout and shared elements, content swaps (§4). Frequent-use UI, so motion is short
and small. Tokens: `spring.snappy`, `dur.fast|base`, `ease.out|standard`, `distance.tabSlide`.

### API

```tsx
<Tabs.Root defaultValue="overview">
  <Tabs.List aria-label="Product">
    <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
    <Tabs.Trigger value="specs">Tech specs</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Panel value="overview">…</Tabs.Panel>
  <Tabs.Panel value="specs">…</Tabs.Panel>
</Tabs.Root>
```

| Part | Props |
|---|---|
| `Root` | `value` / `defaultValue` / `onValueChange`, `className`, rest on a `div`. |
| `List` | `aria-label` (or `aria-labelledby`), `className`, rest on the `tablist`. |
| `Trigger` | `value` (unique), `disabled`, rest on the `button`. |
| `Panel` | `value`, rest on the `tabpanel`. |

### Edge cases

- **No value:** no underline; first enabled tab is the Tab stop; every panel hidden.
- **Many tabs:** the list scrolls horizontally (scrollbar hidden); focus rings are inset so they aren't clipped.
- **Rapid switching:** the underline retargets; the last panel's entrance restarts from its current frame.
- **Panels of different height:** height changes instantly at the start of the swap (no height animation).
- **RTL:** Left/Right follow visual order.
- **SSR:** the active panel and underline render in place; hidden panels use `hidden`.

### Accessibility

WAI-ARIA tabs with automatic activation: `tablist` / `tab` (`aria-selected`, `aria-controls`) /
`tabpanel` (`aria-labelledby`, focusable). Roving tabindex; Left/Right wrap and skip disabled,
Home/End jump. Visible inset focus ring; tabs are ≥ 44px tall.

**Reduced motion:** the underline jumps; no hover surface; the incoming panel fades at `dur.fast`
without sliding.

### Acceptance checks

1. ARIA wiring correct; only the active panel is visible. *(unit)*
2. Exactly one Tab stop (the active tab). *(unit)*
3. Click activates and reports once. *(unit)*
4. Arrow keys move + activate, wrap, skip disabled; Home/End. *(unit)*
5. Tab from the list reaches the active panel. *(unit)*
6. One underline through rapid changes, under the active tab. *(unit)*
7. Reduced motion: underline at its final position immediately; panel not translated. *(e2e)*
