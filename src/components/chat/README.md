# Chat

A conversation thread. New messages rise from the composer; the thread follows the newest message
only while you are at the bottom, and if you scrolled up to read, a "Jump to latest" pill waits
instead of pulling you away.

## Spec

**At rest.** A card with the thread above a pinned composer slot. User messages sit on the end side
in a quiet bubble (`--su-bg`, hairline ring, smaller radius on the corner nearest the composer);
assistant messages read as plain text on the start side. Optional times sit under each message.

**A new user message** rises from the composer: `y: activity.messageRise`, `scale.enter`, opacity,
origin bottom-end, `dur.base`, `ease.out`. Assistant messages only rise half as far: they did not
travel from anywhere. Earlier messages make room with `layout="position"` (`spring.layout`).

**Typing.** A small bubble with three dots (`cycle.dots`) grows from its bottom-start corner and
leaves when the reply arrives.

**Following.** While within `activity.stickToBottom` of the bottom, new messages scroll smoothly into
view and streaming content stays pinned. Scrolling up stops following; new messages then show a
"Jump to latest" pill above the composer (translucent surface, grows in from `scale.enter`). Sending
a message always brings you down to it.

**Patterns.** Enter from where things come from (§2.2), layout. Tokens: `activity.messageRise|stickToBottom`,
`dur.*`, `ease.out`, `scale.*`, `spring.layout`, `distance.tooltipOffset`, `cycle.dots`.

### API

```tsx
<Chat messages={messages} typing={waiting} composer={<PromptInput onSubmit={send} busy={busy} />} />
```

| Prop | Type | Notes |
|---|---|---|
| `messages` | `ChatMessage[]` | `{ id, role: "user" \| "assistant", content, time? }`, oldest first. |
| `typing` | `boolean` | Shows the typing bubble. |
| `composer` | `ReactNode` | Pinned under the thread. |
| `label` | `string` | Accessible name, default "Conversation". |
| `emptyState` | `ReactNode` | Shown with no messages. |
| `className`, rest | | Spread on the root `section`; set its height with `className`. |

### Edge cases

- **Empty:** a one-line prompt in the middle.
- **Long messages / streaming:** the thread stays pinned while you are at the bottom (ResizeObserver).
- **Scrolled up:** never yanked down by the assistant; the pill appears instead.
- **Rapid messages:** layout animations retarget; smooth scrolls chain to the latest bottom.
- **SSR:** renders the thread at rest; it scrolls to the bottom on mount.

### Accessibility

The thread is a focusable `role="log"` (polite live region), so new messages are announced once and
the keyboard can scroll it. Each message is an `article` labelled "You" or "Assistant". The typing
bubble carries "Assistant is typing" for screen readers.

**Reduced motion:** messages and the pill fade at `dur.fast`; scrolling jumps instead of gliding;
dots are static.

### Acceptance checks

1. Messages render with the right side and labels; the thread is a `log`. *(unit)*
2. The typing bubble appears with screen-reader text and leaves when `typing` ends. *(unit)*
3. Empty state shows when there are no messages. *(unit)*
4. Scrolled up + new assistant message shows "Jump to latest"; clicking it scrolls down and hides it. *(e2e)*
5. At the bottom, a new message is followed without the pill. *(e2e)*
6. Reduced motion: no transforms on entering messages. *(e2e)*

## Design-system exceptions

- The typing dots loop only while a reply is pending and are static under reduced motion.
