# Prompt Input

A chat composer: a box that grows with the text, attachment chips, and a send button that becomes
Stop while a response streams.

## Spec

**At rest.** A rounded surface with a one-line text box, an optional toolbar on the start side of the
bottom row, and a round send button on the end side. The send button is a quiet grey disc until
there is something to send, then turns solid `--su-fg`. Focus inside the box warms the border toward
the accent and lifts the shadow (`dur.fast`, `ease.standard`).

**Typing.** The box grows one line at a time up to `maxRows`, then scrolls. Growth is instant: it is a
layout change and is never animated. Enter sends, Shift+Enter breaks the line, and Enter during IME
composition is left alone.

**Busy.** While `busy`, the arrow crossfades to a stop square in place (`dur.fast`, `scale.enter`,
2px blur on both layers so the overlap never reads as two icons). Enter no longer sends; the button
calls `onStop`.

**Attachments.** Chips enter from `scale.enter` + opacity (`dur.base`); removing one shrinks it out
(`exitDur(dur.fast)`) while the others slide over (`layout="position"`, `spring.layout`). Focus returns
to the text box.

**Patterns.** Press (§4), crossfade (§3), layout. Tokens: `dur.*`, `ease.out`, `scale.*`,
`spring.layout`, `distance.crossfadeBlur`.

### API

```tsx
<PromptInput onSubmit={(text) => send(text)} busy={streaming} onStop={stop} toolbar={<ModelPicker … />} />
```

| Prop | Type | Notes |
|---|---|---|
| `value` / `defaultValue` / `onValueChange` | `string` | Draft text, controlled or not. |
| `onSubmit` | `(text) => void` | Trimmed text. Uncontrolled drafts clear after sending. |
| `busy` / `onStop` | `boolean` / `() => void` | Send becomes Stop. |
| `attachments` / `onRemoveAttachment` | `PromptAttachment[]` / `(id) => void` | Chips above the text. |
| `toolbar` | `ReactNode` | Start side of the bottom row. |
| `placeholder`, `label`, `maxRows`, `disabled` | | Defaults "Ask anything", "Message", 8. |
| `className`, rest | | Spread on the root `form`. |

### Edge cases

- **Whitespace only:** cannot be sent. **Very long text:** scrolls after `maxRows`.
- **Rapid busy toggles:** the icon crossfade retargets; never two icons at rest.
- **Controlled:** the parent clears the draft itself after `onSubmit`.
- **SSR:** renders the one-line box; growth runs after mount.

### Accessibility

A real `form` and `textarea` named by `label`, described by "Enter to send, Shift+Enter for a new
line." The button is named "Send message" or "Stop response". Remove buttons are named after the file.

**Reduced motion:** no scale or blur; icons and chips fade at `dur.fast`.

### Acceptance checks

1. Enter sends the trimmed text and clears an uncontrolled draft; Shift+Enter does not send. *(unit)*
2. Empty or whitespace drafts cannot be sent. *(unit)*
3. While busy the button is "Stop response" and calls `onStop`; Enter does not send. *(unit)*
4. Removing an attachment calls `onRemoveAttachment(id)` and refocuses the text box. *(unit)*
5. The box grows with the text and stops at `maxRows`. *(e2e)*
6. Reduced motion: the send/stop swap uses no transform. *(e2e)*
