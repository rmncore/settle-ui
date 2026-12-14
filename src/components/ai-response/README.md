# AI Response

A streamed answer. New words settle in with a short fade while the rest of the text stays still; the
reasoning folds away behind one line; the actions arrive only once the answer is finished.

## Spec

**Thinking.** One muted line, "Thinking", with three small dots in a slow wave (`cycle.dots`). If
`reasoning` is given, the line is a disclosure button.

**Streaming.** The parent appends to `text`. Each new word fades in from a 2px blur (`su-word-in`,
`dur.base`, `ease.out`) as a CSS animation, so it runs off the main thread and never restarts for words
already shown. Words present when the component mounted do not animate. A steady block caret sits at
the end of the last paragraph; it does not blink, because the text itself is already moving.

**Done.** The caret goes, and Copy and Regenerate arrive under the text (`tooltipOffset` rise +
opacity, `stagger.tight`). Copy crossfades to a check for `activity.copiedHold`.

**Reasoning.** "Thought for 6 seconds" opens the model's reasoning, indented with a hairline on the
start side. It wipes down (`clip-path: inset()`, `spring.layout`) while the answer glides down with it
(`layout="position"`); the chevron turns on the same spring.

**Error.** A quiet inline alert with "Try again".

**Patterns.** Text (§4: words, not letters, no wrapping changes), crossfade (§3), clip-path reveal.
Tokens: `dur.*`, `ease.out`, `spring.layout`, `stagger.tight`, `distance.*`, `activity.copiedHold`, `cycle.dots`.

### API

```tsx
<AiResponse text={answer} status={status} reasoning={thoughts} thoughtFor="6 seconds" onRetry={regenerate} />
```

| Prop | Type | Notes |
|---|---|---|
| `text` | `string` | Plain text; blank lines split paragraphs. |
| `status` | `"thinking" \| "streaming" \| "done" \| "error"` | Default "done". |
| `reasoning` / `thoughtFor` | `string` | Collapsed disclosure. |
| `errorMessage`, `onRetry`, `onCopied`, `actions` | | Error copy, regenerate, after-copy hook, extra actions. |
| `className`, rest | | Spread on the root `article`. |

### Edge cases

- **Mounted already done:** renders the final text with no animation.
- **A word split across chunks** ("wor" + "ld"): the same span grows; it does not re-animate.
- **Very long answers:** only new spans animate; old ones are static DOM.
- **Clipboard blocked:** the check still shows; `onCopied` still fires.
- **SSR:** renders the text as it is.

### Accessibility

`article` with `aria-busy` while thinking or streaming, so screen readers wait for the whole answer.
A status region announces "Response complete" (or the error) once, never per chunk. The reasoning
button has `aria-expanded`/`aria-controls`. Copy and Regenerate are named icon buttons ≥ 44px.

**Reduced motion:** words fade at `dur.fast` without blur; no chevron turn or wipe; thinking dots are static.

### Acceptance checks

1. Text mounted as "done" has no animated words; words appended later are marked new. *(unit)*
2. `aria-busy` is set while streaming and cleared when done. *(unit)*
3. Finishing announces "Response complete" once. *(unit)*
4. The reasoning disclosure toggles `aria-expanded` and shows the reasoning. *(unit)*
5. Copy writes the text and shows "Copied". *(unit)*
6. Error state shows the message and "Try again" calls `onRetry`. *(unit)*
7. Only opacity/filter animate on new words. *(e2e)*

## Design-system exceptions

- The thinking dots loop only in the `thinking` status and are static under reduced motion.
- The streaming block caret uses a 2px radius, below `--su-radius-sm`: it is ~0.45em wide, so a token radius would make it a pill.
