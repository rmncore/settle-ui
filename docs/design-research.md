# Design research: why settle-ui reads as AI-generated, and the redesign plan

December 2026. Method: heuristic audit of the live site (1440×900, dark theme) and the source of
`app/`, scored against CLAUDE.md §2 and §5. No participants yet; §5 below is the study that
validates the redesign.

## 1. Findings

The components are mostly fine: 98 of them use `--su-*` tokens, only 4 files contain raw hex colours,
3 use gradients. **The slop lives in the site shell** (`app/hero.tsx`, `app/globals.css`, `app/logo.tsx`,
`app/page.tsx`), which is the first and only thing most visitors judge.

| # | Finding | Where | Severity |
|---|---|---|---|
| F1 | Hero background is 105 purple "silk" SVG strokes + 155 sparkle dots + purple radial glows, drifting on a 10s infinite loop. Hits four items on the §2 banned list at once (purple gradient, particles, glow, purposeless loop). | `hero.tsx` `Waves`, `.waves` | Critical |
| F2 | A second, off-system accent. The shell hard-codes violet (`--violet`, `#9166ff→#7340eb` button, purple logo) while every component uses the blue `--su-accent`. Two accents, neither from the token set. | `globals.css:20-21,49-58`, `logo.tsx` | Critical |
| F3 | The template hero formula: sparkle-icon pill eyebrow ("98 open-source components") → giant headline with one *serif italic accent word* → grey subline → gradient primary + ghost secondary button. This exact stack is the most recognisable AI landing-page pattern of 2025–26. | `hero.tsx` | High |
| F4 | Glowing primary button: gradient fill, coloured 22px glow shadow, inner highlight, hover = `filter: brightness(1.18)`. Violates "two layered low-opacity shadows" and uses hard-coded `.2s` timing. | `.actions a` | High |
| F5 | Featured cards carry purple radial tints, the bar chart is restyled with a purple gradient, the fanned photo cards have 2px white borders and heavy `#0005` shadows. Restyles components *away* from their own tokens. | `.spotlight`, `.sample [data-bar]`, `.fan` | High |
| F6 | The catalogue is 98 identical window frames in a 2-column grid with fake filename headers (`dock.tsx` + grey dot). Every item gets the same weight, so nothing feels curated. Reads as generated, not edited. | `page.tsx`, `window-frame.tsx` | Medium |
| F7 | Copy is generic: "Interfaces in motion.", "Free to use, customize, and ship.", "Surprise me". Says nothing a competitor couldn't. The principles section — the actual differentiator — is buried at the bottom. | `hero.tsx`, `page.tsx` | Medium |
| F8 | Shell bypasses tokens: raw hex, hand-tuned radii (9px, 13px, 24px), `.2s`/`.5s` timings, `letter-spacing: -.069em`. The site breaks the rules its own CLAUDE.md sets for components. | `globals.css` | Medium |
| F9 | Performance: the homepage mounts ~98 live previews; the in-app browser timed out rendering it twice. A slow first paint makes "premium" impossible. | `page.tsx` | Medium |

Root cause in one line: **the shell was decorated to look exciting instead of letting the components
be the exciting thing.** Paid kits and Apple pages do the opposite — near-monochrome chrome, one
real interaction above the fold, and type doing the work.

## 2. Design direction

"A quiet instrument." Neutral, near-monochrome site; the single accent appears only where a component
is being touched. The hero *is* a component you can use, not a picture of motion.

- **Colour:** delete `--violet`. Shell uses only `--su-fg/bg/muted/border/surface`. `--su-accent`
  shows up on focus rings, active states and inside demos — nowhere decorative.
- **Type:** one family (system stack), no serif accent word. Headline smaller and calmer
  (`clamp(44px, 6vw, 84px)`, tracking ≈ −0.035em). Weight contrast instead of colour contrast.
- **Surfaces:** flat `--su-surface` cards, hairline border, `--su-shadow-sm`. Radii only from
  `--su-radius-*`. No gradients, glows, tinted radial fills.
- **Motion on the page itself:** nothing loops. The only motion is what the visitor causes.
- **Logo:** monochrome mark in `currentColor`.

## 3. Redesign plan

Phased so each phase ships on its own and passes section 11 commands.

### Phase 1 — Strip the slop (small, highest impact)
1. Delete `Waves`, `.waves`, the `drift` keyframes and the sparkle icon.
2. Remove `--violet` and every hex/gradient/glow in `globals.css`; primary CTA becomes a solid
   `bg-su-fg text-su-bg` pill with the standard press scale (0.97, `dur.instant`).
3. Logo to `currentColor`.
4. Stop restyling components in `.spotlight`/`.sample` (purple bars, radial tints, fan borders).
5. Move remaining shell CSS to Tailwind utilities on tokens; delete magic numbers.

Acceptance: `grep -E '#[0-9a-f]{3,8}|gradient|violet' app/` returns nothing outside demo images;
no `infinite` animation runs on `/` at rest; light and dark screenshots updated.

### Phase 2 — A hero you can touch
Replace the decorative hero with one live, input-driven composition — e.g. a single product card
(real product, real price) whose pieces are settle-ui components: a segmented control that
switches monthly/yearly, a rolling price, a hold-to-confirm buy button. Copy states the promise
plainly ("Motion components for React that feel hand-made. Free.") plus one install line
(`npx` / copy). Reduced motion shows the finished card.

Acceptance: hero contains ≥ 1 interactive component above the fold at 1440×900 and 390×844;
no animation without input; LCP element is text.

### Phase 3 — Curate the catalogue
1. Homepage shows ~8 hand-picked components in an editorial layout (mixed sizes, one per idea),
   each with a one-line "what to try" hint ("Fling it", "Hold for 2s").
2. Full catalogue moves to `/components`: a dense index (name, category, short description,
   static thumbnail or poster frame), live preview only on hover/focus or on the detail page.
   Fixes F9.
3. Drop the fake filename chrome from `WindowFrame`; label with the component name only.

Acceptance: `/` mounts ≤ 10 live previews; `/components` lists all registry entries and is
keyboard-filterable by category; no long task > 50ms on load with 4× CPU throttle.

### Phase 4 — Lead with the principles
Bring "Interruptible / Driven by your hand / Quiet by default / Accessible" up to a section right
under the hero, each principle demonstrated by a tiny live example rather than a paragraph.

### Phase 5 — Component sweep
Audit the 4 files with raw hex, 3 with gradients and 8 with infinite animations against §2/§5;
fix or justify each in its README.

## 4. Order and effort

| Phase | Effort | Impact |
|---|---|---|
| 1 Strip | ~0.5 day | Removes nearly all of the "AI" read |
| 2 Hero | 1–2 days | Gives the site a point of view |
| 3 Catalogue | 1–2 days | Curation + perf |
| 4 Principles | ~1 day | Differentiation |
| 5 Sweep | ~1 day | Consistency |

## 5. Validation study (run after Phase 2)

- **Who:** 6–8 front-end developers / designers who have used shadcn, Aceternity, Magic UI or
  Motion+ in the last year.
- **5-second test** (old vs new hero, counterbalanced): "What is this? Would you guess it's free or
  paid? Does anything feel generic?" Success: ≥ 5/7 say "paid" or "hand-made" for the new version,
  and none name gradients/glow as a first impression.
- **Task test (15 min):** find a component for "confirm a destructive action", open it, copy it.
  Measure time-to-component and wrong turns in the new catalogue.
- **Interview probes:** "Which kit does this remind you of?" · "What would make you trust this
  enough to ship it?" · "What did you try to touch first?"
- **Synthesis:** affinity map of first-impression words; fix anything 3+ people mention.
