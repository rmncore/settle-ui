# Avatar Stack

Overlapping avatars that fan out when you point at them; the one under the pointer lifts.

## Spec

Avatars overlap by 30% of their size. Hover (fine pointer) or focus inside spreads each by `distance.avatarSpread`
on `spring.snappy`; the hovered avatar rises `distance.nudge` and comes to the front. Overflow becomes "+N".

**Patterns.** Tokens: `distance.avatarSpread|nudge`, `spring.snappy`.

### API

`<AvatarStack people={[{ name, src? }]} max={4} size={36} />`

### Accessibility

A list named "N people"; each avatar is named (alt text or visually hidden name) and focusable; "+2" reads "and 2 more".
**Reduced motion:** no spread or lift.

### Acceptance checks

1. Shows `max`, names everyone shown, summarises the rest. *(unit)*
2. Photos have alt text. *(unit)*
