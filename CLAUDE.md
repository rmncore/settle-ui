# CLAUDE.md — settle-ui

You are working in **settle-ui**, an open-source library of premium-feeling motion components, animations
and templates for React. This file is everything you need to design, build and verify **any** component
in this repo. There is no fixed list of components: when asked for something new, use the principles
here to decide how it should look, move and behave.

> **Stack (confirmed).** React 19.3 + TypeScript 6.0 (strict), Next.js 16 App Router (components are
> client components), Tailwind CSS v4, `motion` v15 imported from `motion/react`.
> Tests: Vitest 5 + Testing Library (jsdom), Playwright (Chromium) for keyboard, reduced-motion and
> visual checks. ESLint 9 + `eslint-config-next` (TS and ESLint are held at these majors because the
> Next lint stack doesn't support TS 7 / ESLint 10 yet).
> Read reduced motion via `useMotionPreference()`, not motion's `useReducedMotion()`: motion caches
> the media query once, ours follows live OS changes and is mockable in tests.

---

## 1. What settle-ui is

- A **free** library that feels like a **paid** one. The free animated-component space is crowded
  (shadcn add-ons, glowing backgrounds, sparkles, beams). settle-ui wins on *feel*, not on count.
- Layout and restraint follow **Apple product pages**: generous space, one idea per screen, large
  confident type, motion that explains rather than decorates.
- Every component must look hand-made by a careful designer. If a reviewer could say "this looks
  AI-generated", it is not done.
- Write original code. Never copy code, CSS or text from other component libraries; build from the
  principles below.

---

## 2. What makes motion feel premium (and what makes it look AI-generated)

Paid kits (motion.dev's Motion+, React Bits Pro, Aceternity's paid blocks, Framer marketplace sellers)
and award-winning sites (Awwwards, Godly, Codrops case studies, Apple product pages) share the same
traits. Premium motion is:

1. **Interruptible.** Clicking, hovering, dragging or scrolling mid-animation retargets smoothly from
   where things are. Nothing snaps or restarts from zero.
2. **Physically honest.** Elements come from where they belong: popovers grow from their trigger, sheets
   slide from their edge, cards morph from the card that opened them. Nothing grows from `scale(0)`.
3. **Driven by input.** The best pieces respond to the user's hand: drag with momentum, fling with
   velocity, scroll position and scroll speed. Time-based loops are the weakest form of motion.
4. **Choreographed.** Related parts move together with small, deliberate offsets. One thing leads,
   the rest follow. Not everything animates.
5. **Fast to respond, calm to finish.** Feedback is immediate; settling is gentle.
6. **Quiet by default.** Neutral surfaces, one accent, soft shadows, hairline borders. The motion is
   the decoration.
7. **Detailed at the edges.** Rubber-band resistance at limits, correct behaviour on resize, no jump on
   the first or last frame, sensible states when empty, loading, or overflowing.

Signs a component looks AI-generated — avoid all of these unless the user explicitly asks:

- Purple-to-blue or rainbow gradients, neon glows, glowing borders, "aurora", "sparkles", "beams",
  floating particles, grain-plus-gradient hero backgrounds.
- Everything fading up 20px on scroll with the same timing.
- Bouncy springs on things that should feel solid (menus, dialogs, buttons).
- Permanent looping motion with no purpose.
- Lorem ipsum, emoji bullets, "Revolutionize your workflow" copy in demos.
- Heavy single drop shadows, oversized blur, mismatched corner radii.

---

## 3. Motion tokens (single source of truth)

Define these in `src/lib/motion/tokens.ts`, mirror them as CSS variables in `src/styles/motion.css`
(`--su-ease-out`, `--su-dur-base`, …). Components import tokens; they never inline numbers. If a
component truly needs a new value, add a named token with a comment saying why.

```ts
export const ease = {
  out: [0.23, 1, 0.32, 1],        // enter / exit (default)
  inOut: [0.77, 0, 0.175, 1],     // moving or morphing on screen
  standard: [0.25, 0.1, 0.25, 1], // hover, colour
  drawer: [0.32, 0.72, 0, 1],     // sheets, drawers, mobile menus
} as const;

export const dur = {
  instant: 0.1,  // press feedback
  fast: 0.16,    // hover, small popovers, reduced-motion fades
  base: 0.24,    // dropdowns, content swaps
  slow: 0.4,     // modals, sheets, toasts
  scene: 0.7,    // marketing-only moments
} as const;

export const spring = {
  snappy: { type: "spring", duration: 0.35, bounce: 0.1 },  // snaps, carousels, toggles
  soft:   { type: "spring", duration: 0.5,  bounce: 0.2 },  // playful or "alive" elements, drag release
  layout: { type: "spring", duration: 0.45, bounce: 0.08 }, // layout / shared-element morphs
} as const;

export const stagger = { tight: 0.03, base: 0.05, loose: 0.08 } as const;
```

`useSpring(source, …)` takes `follow.*` (same springs, `duration` in **milliseconds**), never
`spring.*`: unlike `animate()` and `transition`, `useSpring` does not convert seconds, so
`spring.soft` there becomes a ~10ms spring that tracks 1:1.

### Rules for choosing

| Situation | Easing | Duration |
|---|---|---|
| Enter / exit | `ease.out` | by size (below) |
| Moving or morphing while visible | `ease.inOut` or `spring.layout` | `base`–`slow` |
| Hover, colour | `ease.standard` | `fast` |
| Constant motion (marquee, progress) | `linear` | n/a |
| Drag release, fling, snap | `spring.snappy` / `spring.soft` | spring |
| Scroll-linked | linear in progress | scroll |

- **Size sets duration:** press 100–160ms · tooltip 125–200ms · dropdown 150–250ms ·
  modal/sheet 250–450ms · marketing scenes may be longer or scroll-linked.
- **Frequency sets intensity:** things used constantly (tabs, menus, command palettes) get short,
  subtle motion or none. Rare moments (first load, success) may get more.
- **Never `ease-in` for UI.** It delays the moment the user is watching.
- **Enter from scale 0.96 + opacity 0**, never scale 0. Blur on enter (≤ 8px) only on large surfaces.
- **Exits are 20–30% shorter than enters.**
- **Stagger 30–60ms**, capped so the last sibling starts within ~400ms. Stagger never blocks input.
- **Springs: bounce 0.1–0.25.** Bounce above ~0.1 only for drag, fling, or deliberately playful parts.
- **Asymmetric timing:** respond fast, let user-driven parts run slow (e.g. hold-to-confirm fills
  linearly over ~2s, releases in ~200ms).
- **Crossfades between two states:** add ~2px blur to the outgoing layer to hide the overlap.

---

## 4. Interaction patterns and how to build them

Use these patterns as the building blocks for any component.

### Press and hover
- Pressable elements scale to 0.97 on press (`dur.instant`, `ease.out`), release on pointer up.
- Hover effects only under `(hover: hover) and (pointer: fine)`; touch devices fire false hovers.
- Pointer-following effects (tilt, magnetic, spotlight, cursor followers) go through `useSpring`,
  never bound 1:1 to the pointer. Clamp tilt to ±8deg.

### Popovers, menus, dialogs
- Popovers/menus scale from their trigger (transform origin set from the trigger rect).
- Dialogs scale from centre, or use a shared-element (`layoutId`) transition from the element that
  opened them.
- One surface that morphs between contents beats closing one panel and opening another (e.g. a nav
  dropdown that resizes as you move between items, with content sliding in the direction of travel).
- Never animate width/height for size changes: measure with `ResizeObserver` and animate
  `clip-path: inset()` or a scaled background layer while content stays unscaled.

### Drag, swipe, fling
- Capture the pointer once a drag starts; ignore extra touch points.
- Start a drag only after ~6px of movement; lock to an axis so vertical page scroll still works.
- Ignore the click that ends a drag (moved > 5px).
- Decide on release by **velocity first** (> ~0.4–0.5 px/ms), distance second (~40% of size).
- Past natural limits, apply rubber-band resistance (~0.35×), never a hard stop.
- Project momentum (`velocity × 0.2`) before snapping to the nearest item.

### Scroll
- **Scroll-linked**: `useScroll({ target, offset })` → `useTransform` ranges. Progress is linear;
  shape the feel with keyframe ranges, not easing. Optional `useSpring` smoothing for a softer follow.
- **Pinned scenes** (Apple-style): a tall section (150–400vh) with a `position: sticky` stage at
  `100svh`; content changes with progress. Use `svh` so mobile toolbars don't cause jumps.
- **Image sequences**: draw frames on `<canvas>`; frame = `round(progress × (n − 1))`; draw in rAF,
  never in React render; load frame 0 first, then coarse-to-fine (every 8th, 4th, 2nd, rest); draw
  the nearest loaded frame while waiting; cap DPR at 2.
- **Scroll-velocity**: `useVelocity(scrollY)` → `useSpring` → clamp → multiply a base speed. Good for
  marquees, skew, and parallax intensity.
- **Scroll-triggered reveals** (on enter, not linked): use sparingly and vary them; never apply the
  same fade-up to every block on a page.

### Layout and shared elements
- `layout` / `layoutId` for reorders, expanding cards, tab indicators, morphing pills.
- Keep layout trees small (they run on the main thread). Correct child distortion with
  `layout="position"` or counter-scaling; animate `borderRadius` through motion so it stays correct.

### Text
- Animate words or lines, rarely single letters, so it reads at a human pace.
- Never change line wrapping during an animation (no width or letter-spacing animation).
- Numbers: tabular figures; only changed digits move; format with `Intl.NumberFormat().formatToParts`.

### Constant motion
- Loops (marquees, tickers) use `linear`, wrap seamlessly with modulo, pause offscreen and in hidden
  tabs, and offer a pause control when the content matters.

---

## 5. Visual style

- Colours only from CSS variables: `--su-fg`, `--su-bg`, `--su-muted`, `--su-border`, `--su-accent`,
  `--su-scrim`. One accent colour at most. Works in light and dark.
- Radius tokens `--su-radius-sm|md|lg|xl`; nested radii follow `outer = inner + padding`.
- Shadows: two layered, low-opacity shadows. Borders: 1px hairlines at low contrast.
- Type: consumer's font or system stack; tight tracking on large headings; `clamp()` for fluid sizes.
- Translucent surfaces: `backdrop-filter: blur(20px) saturate(1.4)` with a solid fallback.
- Demos use realistic content (product names, prices, photos), centred on a calm background with
  Apple-style spacing.

---

## 6. Accessibility (required, not optional)

- **Reduced motion:** every component reads `useReducedMotion()` (or the shared
  `useMotionPreference()` hook). Under reduced motion: remove translation, scale, rotation, parallax,
  3D, pinning and scroll-scrubbing; keep opacity/colour changes at `dur.fast`; stop auto-play and
  loops; show a finished, readable state. It should look intentional, not broken.
- **Keyboard:** everything reachable with Tab and operable with Enter/Space; arrow keys where the
  pattern expects them (carousels, tabs, menus, radio groups). Visible `:focus-visible` ring.
- **Overlays:** trap focus, `Escape` closes, focus returns to the trigger, background is `inert`.
- **Semantics:** correct ARIA pattern (disclosure navigation, dialog, radiogroup, carousel with
  `aria-roledescription`, `role="status"` for live updates). Decorative layers `aria-hidden`.
- **Animated text and numbers** expose the final value once (visually hidden text), not every frame.
- **Moving content > 5s** gets a pause control (WCAG 2.2.2).
- Touch targets ≥ 44×44px. Contrast meets WCAG AA in both themes. Content survives 200% zoom.

---

## 7. Performance

- Animate `transform` and `opacity`. `clip-path` and `filter` only when needed. Never animate width,
  height, top, left, margin or padding.
- Per-frame values live in motion values (`useMotionValue`, `useTransform`, `useSpring`,
  `useScroll`). No React state updates per frame; assert render counts stay flat in tests.
- Put transforms on the animated element itself, not via a CSS variable on a parent.
- Predetermined motion can use CSS/WAAPI (off the main thread); dynamic or interruptible motion uses
  motion values.
- Passive scroll listeners; heavy work in rAF; pause offscreen (IntersectionObserver) and in hidden tabs.
- Lazy-load heavy assets; preload only what the first viewport needs.
- `will-change` only while animating.
- Budget: CLS 0, no long task > 50ms during interaction, steady 60fps in Chrome with 4× CPU throttle.
- Dependencies: only `react`, `motion`, `clsx`/`tailwind-merge`. Ask before adding anything else
  (Three.js/WebGL included).

---

## 8. File layout and conventions

```
src/
  components/<component-name>/
    <component-name>.tsx       # "use client"; PascalCase export
    <component-name>.test.tsx  # unit + a11y tests
    index.ts                   # public exports
    README.md                  # spec, usage, props, notes, measured perf
  lib/motion/
    tokens.ts
    use-motion-preference.ts   # reduced motion + hover capability
  lib/cn.ts
  styles/motion.css
app/
  page.tsx                                # gallery of every component
  components/<component-name>/page.tsx    # full-screen demo
e2e/<component-name>.spec.ts              # keyboard, reduced motion, screenshots
```

- Folders kebab-case, components PascalCase. Named exports only.
- TypeScript strict; exported props interface with TSDoc on every prop.
- Accept `className` and spread remaining props on the root element.
- Compound components (`Carousel.Root`, `Carousel.Item`) when users arrange parts.
- Stateful components support controlled and uncontrolled use (`value` / `defaultValue` /
  `onValueChange`).
- SSR-safe: no `window` during render; first render shows the final, no-JS state.
- Styling with Tailwind utilities reading the CSS variables; no hard-coded colours, durations or easings.

---

## 9. How to build a new component

1. **Understand the ask.** If the request is loose ("a premium pricing toggle"), decide the most
   restrained version that would still impress a designer. If two readings change the result a lot,
   ask once; otherwise pick and state your choice.
2. **Write a short spec first**, at the top of the component's `README.md`, before code:
   - what it looks like at rest and in each state;
   - which pattern(s) from section 4 it uses and which tokens;
   - props/API;
   - edge cases (empty, one item, many items, long text, resize, fast repeated input, RTL, SSR);
   - accessibility and the reduced-motion version;
   - 5–8 **acceptance checks** that can be verified by a test or a recorded manual check.
3. Add any new tokens to `tokens.ts`.
4. Build the component, then the demo page with realistic content.
5. Write tests for every acceptance check jsdom can cover; Playwright for keyboard, reduced motion
   (`page.emulateMedia({ reducedMotion: "reduce" })`), screenshots in light and dark, and computed
   styles proving only allowed properties animate.
6. Review the motion slowed down (DevTools animation panel or `MotionGlobalConfig.timeScale = 0.25`):
   origins, easing endpoints, first/last frame jumps, sync between properties.
7. Run every command in section 11. Fix everything before finishing.
8. Add it to the gallery and the root README.

---

## 10. Idea bank (inspiration, not a fixed list)

These came from studying paid motion kits, award-winning sites and Apple product pages. Use them as
starting points, combine them, or ignore them for something better.

- **Scroll & storytelling:** pinned product scene, scroll-scrubbed image sequence, word-by-word reading
  reveal, horizontal scroll section, scroll-linked parallax layers, sticky feature list with swapping
  media, progress rail, footer reveal, hide-on-scroll header.
- **Cards & media:** card that expands into an article (shared element, drag to close), swipe card
  stack with undo, depth/coverflow carousel, tilt card with spring, bento grid with hover focus, image
  lightbox with shared transition, before/after slider, hover image trail.
- **Navigation:** morphing mega-menu panel, sliding tab indicator, dock with magnification, command
  palette (subtle, fast), floating pill nav, mobile drawer with drag, app-folder style expanding group.
- **Controls:** rolling number counter, monthly/yearly price switch, hold-to-confirm button, segmented
  control, stepper, rolling-label button, toggle with satisfying spring, range slider with value bubble.
- **Feedback:** morphing status pill that expands into a card, stacked toasts, inline success states,
  skeleton-to-content transitions, upload progress, subtle confetti for rare celebrations only.
- **Text:** scramble/decode text, typewriter with natural rhythm, split-line headline reveal, text that
  fills on hover, velocity-reactive marquee.
- **Cursor & pointer:** smoothed cursor follower, magnetic buttons, spotlight that follows the pointer
  on a card grid.
- **Page level:** curtain or shared-element page transitions, preloader that hands off into the hero.

Anything chosen should pass section 2: input-driven where possible, quiet styling, and polished edges.

---

## 11. Commands

pnpm is pinned in `packageManager` and run through Corepack (`corepack pnpm …`).

```
corepack pnpm dev          # demo site
corepack pnpm typecheck    # tsc --noEmit
corepack pnpm lint
corepack pnpm test         # vitest
corepack pnpm e2e          # playwright (builds + serves on :3100); --update-snapshots for new baselines
corepack pnpm build        # must succeed with no warnings
```

- New component: add it to `src/registry.ts` and the `previews` map in `app/page.tsx`.
- e2e specs navigate with `gotoHydrated()` from `e2e/utils.ts`, never bare `page.goto`. It also
  stores the theme matching the emulated colour scheme (the site is dark-first).
- Tests that depend on gesture timing (release velocity, spring lag) get `@timing` in their title;
  they run in a separate Playwright project after the parallel suite, because CPU load skews them.
- Tokens: subagents or quick prototypes may use named local constants, but promote them to
  `tokens.ts` before the component is registered.

## 12. Definition of done (every component)

- [ ] Short spec written in the component README, and every acceptance check passes.
- [ ] Typecheck, lint, unit, e2e and build pass.
- [ ] Interruptible: rapid repeated input never leaves a stuck or duplicated state.
- [ ] Reduced-motion version reviewed and looks intentional.
- [ ] Keyboard-only walkthrough works; focus visible and returned correctly.
- [ ] Only transform/opacity (or justified clip-path/filter) animate; no per-frame React renders.
- [ ] No hard-coded colours, durations or easings; light and dark both look right.
- [ ] Nothing from the "looks AI-generated" list in section 2.
- [ ] The demo would look at home on an Apple product page.
