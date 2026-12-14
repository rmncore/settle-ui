# Data Table

A table you can sort, filter and select from; rows glide to their new places.

## Spec

Sorting cycles ascending → descending → original order, with natural ordering (`A-3` before `A-12`) and a
spring-turned arrow. Rows animate with `layout="position"` on `spring.layout` (up to 60 rows; larger tables just
update). The filter matches `searchText`; a status shows "n of m" and the selection count.

**Patterns.** Reorder with layout (§4). Tokens: `spring.layout|snappy`.

### API

`<DataTable caption rows columns={[{ key, header, cell?, sortValue?, sortable?, align? }]} getRowId rowLabel? searchText? selectable selected? onSelectedChange? empty? />`

### Accessibility

Native table with caption, row headers, `aria-sort`; sort buttons in headers; select-all is tri-state; row
checkboxes are named "Select …".
**Reduced motion:** rows update in place.

### Acceptance checks

1. Sort cycles with natural order; `aria-sort` follows. *(unit)*
2. Filter and empty state. *(unit)*
3. Row and select-all selection. *(unit)*
