# Pagination

Page numbers with one indicator that slides to the current page.

## Spec

Always the same number of slots (`siblings × 2 + 5`), so the row never changes length while paging. The
current page sits on an ink pill (`layoutId`, `spring.snappy`). Arrows press to `scale.press` and disable
at the ends; they mirror in RTL.

**Patterns.** Sliding indicator (§4). Tokens: `spring.snappy`, `scale.press`, `dur.instant`.

### API

`<Pagination count={12} page? defaultPage? onPageChange? siblings={1} />`; `pageWindow(count, page, siblings)` is exported.

### Accessibility

`nav` "Pagination"; buttons named "Page n", `aria-current="page"`; folds are decorative.
**Reduced motion:** the indicator jumps.

### Acceptance checks

1. Fixed slot count; correct folds at start, middle and end. *(unit)*
2. Numbers and arrows move; arrows disable at the ends. *(unit)*
