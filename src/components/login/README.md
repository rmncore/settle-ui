# Login

A sign-in form whose one button tells the whole story. Also exports `PasswordField`.

## Spec

**At rest.** Card with heading and line, Email and Password fields (`TextField`, password with a
show/hide toggle), "Keep me signed in" checkbox, "Forgot password?" link, and a full-width
`StatusButton`.

**Submitting.** Basic checks first (field errors in each field's reserved line, focus to the first
problem). Then the button rolls to "Signing in" with a spinner, to "Signed in" with a drawn tick, or
shakes once (`distance.shake`) to "Try again" while the reason appears in a line reserved under it.
Editing any field clears the error. No layout shift in any state.

### API

`onSubmit(values) => Promise<void> | void` (throw an `Error` with the message to show), `title?`,
`description?`, `forgotHref?`, `footer?`, `remember?`. `validateLogin` is exported.

### Edge cases

Double submit is ignored while loading or after success. Emails are trimmed. Non-`Error` throws show
a generic message.

### Accessibility

`noValidate` form with our own messages (`role="alert"`, `aria-invalid`, `aria-describedby`).
The toggle is "Show password" with `aria-pressed`. **Reduced motion:** no shake, rolls become fades.

### Acceptance checks

1. Empty submit shows errors and focuses Email. *(unit)*
2. Valid submit calls `onSubmit` with trimmed values and shows success. *(unit)*
3. A thrown message shows as an alert and clears on edit. *(unit)*
4. The password toggle reveals the text. *(unit)*
5. Keyboard-only sign-in in a browser. *(e2e)*
