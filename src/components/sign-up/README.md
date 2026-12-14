# SignUp

Account creation with a password meter that fills as its checklist ticks itself off.

## Spec

**At rest.** Name, Email, Password (`PasswordField`), a four-segment meter with a strength word, a
checklist of rules, optional terms checkbox and a `StatusButton`.

**Typing a password.** Each rule's mark fills with the accent and its tick draws (`dur.base`); the
meter's segments fill from the start edge with `scaleX` (`spring.snappy`, `stagger.tight`), ink for
2–3 and accent at 4; the word (Weak / Fair / Good / Strong) crossfades. Submitting behaves like Login.

### API

`onSubmit(values)`, `rules?` (default: length, case, number, symbol), `terms?`, `title?`,
`description?`, `footer?`. Exports `strength(password, rules)` and `defaultRules`.

### Accessibility

Password is described by its own message and the meter/checklist; each rule reads "Done: …" or
"Needed: …". Missing terms show an alert. **Reduced motion:** segments fade instead of growing.

### Acceptance checks

1. `strength` scores by share of rules. *(unit)*
2. Rules tick off and the meter fills while typing. *(unit)*
3. Terms are required; a valid submit succeeds. *(unit)*
4. Weak password focuses the password with an error. *(unit)*
5. The meter animates `transform` only. *(e2e)*
