# ProfileCard

A person at a glance, with one moment of motion: following.

## Spec

**At rest.** Centred avatar (photo or initials), name, subtitle, a short bio, a row of stats
(followers first) and a Follow button beside optional extra actions.

**Follow.** Press scales to `scale.press`. The label rolls up from "+ Follow" to "✓ Following"
(the tick draws itself), with a 2px blur on the outgoing label; the button eases from ink to a
quiet bordered style (`dur.base`); the follower count rolls by one. Both labels reserve the width,
so the button never resizes.

### API

`name`, `subtitle?`, `avatarSrc?`, `bio?`, `followers` (excluding you), `stats?`,
`following`/`defaultFollowing`/`onFollowingChange`, `actions?`, `locale?`.

### Edge cases

Counts under 10,000 are exact (so +1 is visible); larger ones are compact ("48.2K"). No photo →
initials. Rapid toggling retargets the label roll.

### Accessibility

`article` named by the person. The button keeps one name, "Follow Mira Okafor", and reports its
state with `aria-pressed`. **Reduced motion:** labels crossfade, no roll or draw.

### Acceptance checks

1. Article, initials and stats render. *(unit)*
2. Following toggles `aria-pressed`, keeps the name and adds one follower. *(unit)*
3. Compact numbers from 10,000. *(unit)*
4. The button's width doesn't change when following. *(e2e)*
