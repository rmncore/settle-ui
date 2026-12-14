# Floating Navbar

A translucent pill navbar that slips away while you read down and returns the moment you scroll up.

## Spec

Sticky, 12px from the top, `blur(20px) saturate(1.4)` with a solid fallback. Scrolling down past
`distance.navHideAfter` hides it (`y: -140%`, `dur.base` / `ease.drawer`); scrolling up by more than
`distance.navHideDelta` shows it. On narrow screens the links fold into a `MenuToggle` menu that grows from
the bar (`scale.enter`, `dur.base`). The bar stays while that menu is open.

**Patterns.** Hide-on-scroll header (§10). Tokens: `distance.navHideAfter|navHideDelta`, `dur.base`, `ease.drawer|out`, `scale.enter`.

### API

`<FloatingNavbar brand="Northwind" links={[{ label, href }]} action={<Button />} container? hideOnScroll />`

### Accessibility

`nav` "Main"; a hidden bar is `inert` so focus can't land on it. The toggle has `aria-expanded` / `aria-controls`.
**Reduced motion:** hides and shows by fading.

### Acceptance checks

1. Landmark with links, shown at the top. *(unit)*
2. Menu toggle reveals the compact list. *(unit)*
3. Scrolling down hides it; up shows it. *(e2e)*
