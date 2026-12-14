# Magnetic

Pulls its child (usually one button) toward the pointer through a spring.

## Spec

The child follows `magnetic.buttonPull` of the pointer's offset from its centre, clamped to
`magnetic.buttonMax` px, through `useSpring(follow.soft)`. Attraction starts `range` px (default 24)
outside the child: the wrapper adds padding and cancels it with a negative margin, so layout doesn't
change. Leaving releases it on the same spring. Fine pointers only.

**Patterns.** Pointer-following through springs (§4). Tokens: `magnetic.buttonPull|buttonMax`, `follow.soft`.

### API

`<Magnetic pull? max? range?><Button>Get started</Button></Magnetic>`; rest on the wrapper `span`.

### Edge cases

- Touch and pens: ignored (no false hover). Keyboard: unaffected.
- Resize/scroll mid-hover: the offset is recomputed from the live rect on each move.
- SSR: renders at rest.

### Accessibility

Purely visual; the child keeps its own semantics and focus ring.
**Reduced motion:** no movement.

### Acceptance checks

1. Child renders unchanged and reachable. *(unit)*
2. Reduced motion: moving the pointer doesn't move it. *(unit)*
3. The attraction zone doesn't change layout. *(unit)*
4. Mouse movement offsets the child by at most `buttonMax` px, with transform only. *(e2e)*
