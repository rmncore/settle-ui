# Command Menu

A fast, quiet command palette: ⌘K, type, Enter.

## Spec

Opens at `dur.fast` from `scale.enter` (it's used constantly, so motion stays minimal). Results rank by
prefix, word start, substring, then keywords, grouped under headings. One highlight (`layoutId`) glides
between options on `spring.snappy` and follows the pointer.

**Patterns.** Frequency sets intensity (§3). Tokens: `dur.fast`, `scale.enter`, `spring.snappy`, `exitDur`.

### API

`<CommandMenu commands={[{ id, label, group?, keywords?, hint?, icon?, onSelect }]} open? defaultOpen? onOpenChange? shortcut />`
`matchScore(cmd, query)` is exported.

### Accessibility

Modal dialog (focus trap, inert page, Escape, focus returns). Combobox + listbox with `aria-activedescendant`;
a status announces the result count.
**Reduced motion:** fades only; the highlight jumps.

### Acceptance checks

1. Ranking order. *(unit)*
2. ⌘K opens with focus in search; filtering; Enter runs; focus returns. *(unit)*
3. Arrows wrap; empty state. *(unit)*
