# Scroll Progress Nav

A floating pill showing reading progress and the current section; tap it and it grows into the contents.

## Spec

A ring fills with `scrollYProgress` (scroll-linked, linear) beside the current section's title, which rolls
when the section changes (`travel.lineIn|lineOut`, 2px blur). The current section is the one crossing the
middle of the viewport (IntersectionObserver). Opening morphs the pill into a list with `layout` on
`spring.layout`; the radius animates through motion. Choosing a section smooth-scrolls there.

**Patterns.** Progress rail, morphing pill (§4, §10). Tokens: `spring.layout`, `travel.*`, `distance.crossfadeBlur`, `dur.*`, `radius.*`.

### API

`<ScrollProgressNav sections={[{ id, title }]} container? label="On this page" />`

### Accessibility

The pill is named "On this page: <section>"; the list is a `nav` with `aria-current="location"`; Escape closes.
**Reduced motion:** no morph or roll; jumps scroll instantly.

### Acceptance checks

1. Opens the contents with one current section; Escape closes. *(unit)*
2. The ring tracks scroll progress. *(e2e)*
