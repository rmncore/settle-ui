# Text Field

A labelled input whose focus ring settles onto the field, with a message line that swaps between help
and error without moving anything below.

The roadmap's separate "Form" item is covered by this component's demo: a sign-up form with
validation on submit.

## Spec

**At rest.** Label above, a 44px `--su-surface` input with a hairline, and a reserved 20px line for
help text.

**Focus.** A 2px accent ring appears around the field starting slightly large (`1.04`) and settles to
1 while fading in over `dur.fast` / `ease.out`; it leaves in `exitDur`.

**Error.** The border firms up, `aria-invalid` is set, and the help text is replaced by the error:
the new line drops in `distance.charRise` px and fades in; the old one fades out on top of it
(`popLayout`). The line's height is reserved, so nothing below moves.

**Patterns.** Inline states (§10). Tokens: `dur.fast`, `exitDur`, `ease.out`, `distance.charRise`.

### API

| Prop | Notes |
|---|---|
| `label` | Visible label (required). |
| `description` / `error` | Help text / error message. |
| `trailing` | End adornment (unit, button). |
| `rootClassName` | Wrapper. `className`, `ref` and every input prop go on the input. |

### Edge cases

- **Long messages:** wrap; the reserved line grows (once) for multi-line text.
- **Autofill:** native; no custom styling fights it.
- **SSR:** renders without the ring.

### Accessibility

Native `<label for>`; `aria-describedby` points at the current message; errors use `role="alert"`
so they're announced when they appear.

**Reduced motion:** the ring and message fade only.

### Acceptance checks

1. Label names the input; help text describes it. *(unit)*
2. Error replaces help, sets `aria-invalid`, is announced. *(unit)*
3. One ring, only while focused. *(unit)*
4. Input props pass through; the message line is reserved. *(unit)*
5. Showing an error doesn't move the element below the field. *(e2e)*
