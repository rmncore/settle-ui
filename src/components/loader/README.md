# Loader

Three quiet loading indicators: spinner, dots and an indeterminate bar.

## Spec

- `spinner`: the shared `Spinner`, one turn per `cycle.spin`, linear.
- `dots`: three 6px dots rise 3px and brighten in a wave (`cycle.dots`, staggered by `stagger.loose × 2`).
- `bar`: a 40% segment crosses a 2px track (`cycle.bar`, in-out).

All transform/opacity CSS keyframes, off the main thread. Colour follows the text.

**Patterns.** Constant motion (§4). Tokens: `cycle.spin|dots|bar`, `stagger.loose`.

### API

`<Loader variant="spinner" | "dots" | "bar" label="Loading results" />`; rest on the `span`.

### Accessibility

`role="status"` with a visually hidden label.
**Reduced motion:** everything holds still (the bar shows as a faint full track).

### Acceptance checks

1. Every variant announces its label. *(unit)*
2. No animation classes under reduced motion. *(unit)*

## Design-system exceptions

- The dots, bar and spinner loop endlessly because they are indeterminate progress; mount them only while work is pending. Under reduced motion each shows a static, dimmed state.
