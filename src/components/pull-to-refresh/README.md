# Pull to Refresh

Pull a list down from the top to refresh it.

## Spec

Starting at scroll top, a downward drag past `gesture.dragStart` captures the gesture (vertical only). Pull is
halved, and past `distance.pullRefresh` it meets extra `gesture.rubberBand` resistance. An arrow turns as you near
the threshold; releasing past it holds the list open on `spring.snappy` while `onRefresh` runs, then it springs back.
Touch uses non-passive touch events so the page doesn't scroll; mouse works too.

**Patterns.** Drag with rubber band (§4). Tokens: `distance.pullRefresh`, `gesture.dragStart|rubberBand`, `spring.snappy`.

### API

`<PullToRefresh onRefresh={async () => …} refreshLabel? className="h-96">{list}</PullToRefresh>`

### Accessibility

A Refresh button appears on keyboard focus; `role="status"` announces "Refreshing"; the list is `aria-busy` meanwhile.
**Reduced motion:** the list jumps open and closed; the spinner holds still.

### Acceptance checks

1. The Refresh button runs `onRefresh` and announces it. *(unit)*
2. A mouse pull past the threshold refreshes; a short one springs back. *(e2e)*
