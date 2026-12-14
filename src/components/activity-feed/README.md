# Activity Feed

A team activity feed. New items slide in at the top with a brief accent wash, but only while you are
at the top. Scrolled down to read, they wait behind a "2 new updates" pill so nothing moves under
your eyes.

## Spec

**At rest.** A card with a heading and a scrolling list: initials avatar, "**Maya Chen** merged
**#482 Faster image uploads**", time in tabular figures on the end side, an optional quoted detail
under a hairline. Day headings ("Today", "Yesterday") appear where `group` changes.

**New item, at the top.** It drops a few px into place from above (`charRise × 2`, `dur.base`,
`ease.out`) while the rest slide down (`layout="position"`, `spring.layout`). A faint accent wash sits
behind it for `activity.freshHold`, then fades over `dur.slow`.

**New item, scrolled down.** It is held back. A dark pill, "2 new updates", grows in near the top
(`scale.enter`, `dur.base`). Pressing it scrolls to the top and lets the held items in with the same
entrance. Reaching the top by scrolling does the same.

**Patterns.** Layout; "never move content the user is reading" (§2.7 edge detail). Tokens:
`activity.freshHold`, `dur.*`, `ease.*`, `spring.layout`, `distance.*`, `scale.*`.

### API

```tsx
<ActivityFeed items={events} className="h-[28rem]" />
```

| Prop | Type | Notes |
|---|---|---|
| `items` | `FeedItem[]` | Newest first: `{ id, actor, action, target?, detail?, time, group? }`. |
| `title` / `label` | `ReactNode` / `string` | Heading and accessible name, default "Activity". |
| `className`, rest | | Spread on the root `section`; set its height with `className`. |

### Edge cases

- **Empty:** "Nothing has happened yet."
- **Bursts:** several items at once enter together; the pill count adds up while held.
- **Removed items:** fade out; the rest close the gap.
- **Long targets:** wrap with `text-pretty`; time never wraps.
- **SSR:** renders every item at rest, no wash.

### Accessibility

`section` named "Activity"; a real `ul`. The pill is a button announced through a status region
("2 new updates"). Avatars are decorative; names are in the text.

**Reduced motion:** items fade in at `dur.fast` with no drop or slide; the pill fades; scrolling to
the top jumps.

### Acceptance checks

1. Items render actor, action, target, time and day headings. *(unit)*
2. At the top, a prepended item shows at once with the accent wash. *(unit)*
3. Scrolled down, a prepended item is held and the pill says "1 new update". *(unit)*
4. Pressing the pill shows held items and hides the pill. *(unit)*
5. Empty state. *(unit)*
6. Demo: scroll down, new activity is held behind the pill. *(e2e)*
