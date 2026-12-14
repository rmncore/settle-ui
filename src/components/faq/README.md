# Faq

Frequently asked questions you can filter and search, built on `Accordion`.

## Spec

**At rest.** Heading, an optional category `SegmentedControl` ("All" + categories), a search field,
and the questions as an accordion.

**Filtering.** Questions that stay glide to their new places (`layout="position"`, `spring.layout`);
leaving ones fade out of the flow at once (`popLayout`, `dur.fast`); new ones fade in from
`scale.enter`. Typed words are marked in each question. Search is deferred (`useDeferredValue`) so
typing stays instant on long lists.

### API

`items: { id, question, answer, category?, keywords? }[]`, `categories?`, `searchable?` (default
true), `emptyState?`, `defaultOpen?`, `title?`. `filterFaq(items, category, query)` is exported.

### Edge cases

Every word must match (question, plain-text answer or keywords), case- and accent-insensitive.
Nothing matches → "No questions match “…”" plus `emptyState`. Regex characters in queries are escaped.

### Accessibility

Accordion pattern (buttons in headings, arrow keys between triggers). Search has a label. A
`role="status"` announces "2 questions" while filtering. **Reduced motion:** no glide or scale;
fades only.

### Acceptance checks

1. `filterFaq` matches every word, keywords, accents; respects category. *(unit)*
2. Questions open as an accordion. *(unit)*
3. Search filters, marks matches and announces the count. *(unit)*
4. Category filter narrows the list. *(unit)*
5. Empty state appears. *(unit)*

## Design-system exceptions

- Search-match highlights use a 3px radius so the `<mark>` hugs the text line rather than reading as a chip.
