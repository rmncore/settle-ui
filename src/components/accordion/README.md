# Accordion

Disclosure sections whose content wipes open from the top while the sections below glide down with it.

## Spec

**At rest.** Questions separated by hairlines (top of each item, plus one closing hairline). Each
trigger is a full-width row: text on the start side, a muted chevron on the end.

**Opening.** The item's box grows at once; its content wipes down from the top (`clip-path: inset()`
from 100% to 0 at the bottom) and fades in. Every item below, and the closing hairline, glide from
their old position to the new one with a transform-only layout animation. Clip and glide share
`spring.layout`, so the edge of the content and the next item's hairline move together. The chevron
turns 180° on the same spring.

**Closing.** The content leaves the flow immediately (`AnimatePresence mode="popLayout"`) and clips
upward while the items below rise into its place — the two run together rather than one after the other.

**Patterns.** No height animation (§4: clip-path + transform layout). Tokens: `spring.layout`,
`dur.fast|base`, `exitDur`, `ease.out|standard`.

### API

```tsx
<Accordion.Root defaultValue={["shipping"]}>
  <Accordion.Item value="shipping">
    <Accordion.Trigger>How long does shipping take?</Accordion.Trigger>
    <Accordion.Content>Two to four working days.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

| Part | Props |
|---|---|
| `Root` | `value` / `defaultValue` / `onValueChange` (`string[]`), `multiple`, rest on a `div`. |
| `Item` | `value` (unique), `disabled`, rest on a `div`. |
| `Trigger` | `level` (heading, default 3), rest on the `button`. |
| `Content` | rest on the region `div`. |

### Edge cases

- **Content below the accordion** (outside it) moves at once; only the accordion's own parts glide.
- **Rapid toggling:** layout and clip animations retarget from their current frame; `popLayout`
  keeps at most one leaving copy per item.
- **Long content:** the wipe covers it all in the same time; the spring doesn't lengthen.
- **Single mode:** opening B while A is open runs both at once: A rises away, B wipes open.
- **SSR:** open items render open; closed content isn't in the DOM.

### Accessibility

APG accordion: each `button` sits inside a heading, with `aria-expanded` and `aria-controls`; content
is a `region` labelled by its trigger. Up/Down move between triggers (wrapping), Home/End jump,
Enter/Space toggle. Visible focus ring. Triggers are 56px tall.

**Reduced motion:** no wipe, no layout glide, chevron jumps; content fades at `dur.fast`.

### Acceptance checks

1. Triggers are in headings, collapsed, and closed content isn't rendered. *(unit)*
2. Opening shows a region labelled by and wired to its trigger. *(unit)*
3. Single mode closes the previous item; `onValueChange` reports arrays. *(unit)*
4. Multiple mode keeps several open. *(unit)*
5. Up/Down/Home/End move focus between enabled triggers. *(unit)*
6. Controlled without updates: unchanged. *(unit)*
7. Only `transform`, `opacity` and `clip-path` animate; reduced motion has no clip-path. *(e2e)*
