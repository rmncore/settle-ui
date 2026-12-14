# Dependency Trace

A service dependency map. Point at a node and everything it relies on, and everything that relies on
it, stays lit while the rest steps back; the edges along that path draw themselves outward from it.
Click to pin a trace.

## Spec

**At rest.** Columns of node cards joined by hairline curves. Services nobody depends on sit in the
first column; each dependency sits one column further (longest chain), so every edge points the same
way. A card shows a status dot, the name in mono and one fact ("p95 84 ms"). Degraded services have
an accent dot; services that are down have a solid dot with an accent ring and say "Down".

**Tracing** (hover with a fine pointer, keyboard focus, or a pinned click). Cards outside the trace
fade to `opacity.subdued`; their edges too (`dur.base`). Edges on the trace draw in with
`pathLength` (`dur.slow`, `ease.out`), starting at the active node and stepping outward one column
at a time (`stagger.loose × 2`, capped at `stagger.cap`). A line under the map summarises it:
"checkout-api relies on 4 services · 2 services rely on it".

**Patterns.** Explaining motion (§1: motion that explains), choreography outward from the input.
Tokens: `dur.*`, `ease.out`, `opacity.subdued`, `stagger.*`.

### API

```tsx
<DependencyTrace nodes={services} defaultValue="payments" />
```

| Prop | Type | Notes |
|---|---|---|
| `nodes` | `TraceNode[]` | `{ id, label, detail?, status?: "healthy" \| "degraded" \| "down", dependsOn?: string[] }` |
| `value` / `defaultValue` / `onValueChange` | `string \| null` | The pinned node. |
| `label` | `string` | Default "Dependencies". |
| `className`, rest | | Spread on the root `section`. |

### Edge cases

- **Unknown ids in `dependsOn`:** ignored. **Cycles:** layout stops after one pass per node; the trace walk never loops.
- **Isolated node:** traces to itself ("relies on 0 services").
- **Wide graphs:** the map scrolls horizontally; edges are measured in the scroll content.
- **Resize:** edge positions re-measure (ResizeObserver); nothing animates.
- **Fast hovering:** each new trace replaces the drawing from the start; nothing queues.
- **SSR:** cards render; edges appear after the first measure.

### Accessibility

`section` named "Dependencies". Cards are toggle buttons (`aria-pressed` = pinned) with one tab stop
(roving `tabIndex`); arrow keys move between rows and columns, Enter/Space pins, Escape unpins. The
summary line is a polite live region and describes the active card. Status is in text, not only colour.

**Reduced motion:** edges fade in at `dur.fast` without drawing; dimming stays (opacity only).

### Acceptance checks

1. Columns follow the dependency depth. *(unit)*
2. Pinning a node keeps its upstream and downstream lit and dims the rest. *(unit)*
3. The summary counts dependencies and dependents. *(unit)*
4. Arrow keys move focus between cards; Escape unpins. *(unit)*
5. Hovering a card in the demo draws accent edges. *(e2e)*
