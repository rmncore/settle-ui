# ReadingReveal

A paragraph that lights up word by word as you scroll through it, so the page reads at your pace.

## Spec

**At rest (before reaching it).** Words sit at `opacity.dim`. The text is laid out exactly as it will
end; nothing shifts.

**Scrolling.** Progress is linked to the paragraph's travel through the viewport (default: from its
top reaching 85% of the viewport to its bottom reaching 45%). Each word owns an equal slice of that
range and goes from dim to full opacity across its slice, with a short overlap so the edge is soft
rather than a hard cursor. Scrolling back reverses it. Progress is linear; the feel comes from the
overlap, not easing.

**Patterns.** Scroll-linked (§4); text by words (§4). Tokens: `opacity.dim`.

### API

```tsx
<ReadingReveal as="p" className="text-4xl font-semibold">
  Built for the long afternoon. A battery that lasts the day, a screen you can read in the sun.
</ReadingReveal>
```

| Prop | Type | Notes |
|---|---|---|
| `children` | `string` | The text. Plain string so it can be split into words. |
| `as` | `"p" \| "h2" \| "h3" \| "blockquote"` | Element to render. Default `p`. |
| `offset` | `ScrollOffset` | `useScroll` offset; default `["start 0.85", "end 0.45"]`. |
| `className`, rest | | Spread on the element. |

### Edge cases

- **Short text (one word):** that word fades across the whole range.
- **Long text:** each word's slice shrinks; overlap keeps it smooth.
- **Already past on load (deep link, refresh):** progress reads the real scroll position, so text is
  already lit.
- **Resize / reflow:** words are inline spans; wrapping is the browser's and never changes during
  scroll (only opacity animates).
- **SSR / no JS:** renders at full opacity; dimming only starts after hydration.

### Accessibility

The element's accessible text is the full string (visually hidden copy); the word spans are
`aria-hidden`, so screen readers read one sentence, not fragments.

**Reduced motion:** no scroll-linking; text renders at full opacity.

### Acceptance checks

1. Accessible text equals `children`. *(unit)*
2. Renders the chosen element (`as`). *(unit)*
3. One `aria-hidden` span per word; whitespace preserved. *(unit)*
4. Server/first render is fully opaque. *(unit via `renderToString`)*
5. Reduced motion: every word is fully opaque. *(unit)*
6. Scrolling through lights words in order; scrolling back dims them. *(e2e)*

## Notes

- Animates `opacity` only. One `useScroll` per paragraph; each word derives its opacity with
  `useTransform` — no React renders while scrolling.
