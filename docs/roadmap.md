# Roadmap: expanding the catalogue

Ideas drawn from a survey of easyui.site's 142-component catalogue (December 2026). Every entry is an
**original** settle-ui component built from CLAUDE.md's principles: no code, CSS or copy is taken
from that site. Overlapping ideas are merged into one stronger component; ideas on CLAUDE.md §2's
"looks AI-generated" list, or needing new dependencies, are left out (listed at the end).

Legend: [ ] not started, [~] component, tests and README written; demo page, gallery entry and e2e still to do, [x] done.

Built in batches of about ten. Each batch passes typecheck, lint, unit, e2e and build before the next.

## Batch 1: core controls and overlays

- [x] button: variants, sizes, loading state (merges Button, PressButton)
- [x] switch: thumb that stretches in the direction of travel and can be dragged (merges Liquid Toggle, StretchSwitch)
- [x] checkbox: checkmark that draws itself (DrawCheckbox)
- [x] otp-input: one-time code boxes with paste and auto-advance
- [x] tabs: sliding indicator, content slides in the direction of travel (Animated Tabs)
- [x] tooltip: grows from the side of its trigger (DirectionalTooltip)
- [x] accordion: height via measured clip, chevron in sync (merges Smooth Accordion, UnfoldAccordion)
- [x] toast: stacked, swipe to dismiss, undo with countdown, pauses on hover (merges Notification Stack, Undo Toast, VelocityToast)
- [x] sheet: drag-to-dismiss sheet from any edge (Sheet)
- [x] skeleton: placeholder that hands off into content (Skeleton)

Screenshot baselines for batch 1 are still to record (`e2e --update-snapshots`).

## Batch 2: forms

- [x] select: popover that grows from the trigger (merges SpringSelect, OriginDropdown)
- [x] combobox: searchable select with match highlighting
- [x] text-field: settling focus ring plus label/help/error (LockInput); its demo covers the Form item
- [x] date-picker, calendar: month grid with gliding selection and range preview
- [x] stepper: multi-step progress with drawn checks
- [x] file-upload: drop zone with per-file progress and retry
- [x] drag-to-confirm: slide-to-confirm with rubber band
- [x] rotary-dial (the torque-dial idea): rotary control with angular momentum

## Batch 3: buttons and small motion

- [x] magnetic-button (`Magnetic` wrapper), ripple-button, status-button (idle/loading/success/error), split-button
- [x] expanding-icon-button (BookCallButton idea)
- [x] morphing-icon, menu-toggle (hamburger icon), badge, alert, loader (merges Loader, MorphingShapeLoader)
- Dropped: typewriter-button (a gimmick on a button); a natural-rhythm text typewriter goes in batch 10 instead.

## Batch 4: navigation

- [x] breadcrumb, pill-nav, floating-navbar (GlassNavbar), mega-menu (Morphing Mega Menu)
- [x] branching-menu (branching submenu), pagination (slide pagination), scroll-progress-nav, command-menu (merges Command Menu, Spotlight Search)
- [x] expanding-search (merges Expandable Search, iOS Search Bar), selection-bar (merges Batch Gesture Tray, Selection Basket)

## Batch 5: overlays and focus

- [x] dialog (SettleModal), morphing-dialog, peek-card, product-tour, focus-mode, density-lens
- [x] notification-bell, avatar-stack, pull-to-refresh, cursor-follower

## Batch 6: charts and data

- [x] bar-chart, donut-chart, funnel-chart, area-chart (Interactive Area Chart), live-line-chart
- [x] activity-heatmap, candlestick-chart (hand-built SVG, no dependency)
- [x] data-table (merges Data Table, Advanced Data Table), expandable-row, comparison-table (Smart Comparison)

## Batch 7: app blocks

- [x] earnings, traffic-card, wallet-card (merges Money Card, Wallet Card), wallet-pouch (Wallet Balance, unbranded)
- [x] profile-card, pricing, faq, login, sign-up, payment-status

## Batch 8: AI and activity

- [x] prompt-input, model-picker, ai-response, chat, agent-activity
- [x] activity-feed, interactive-timeline, recovery-ledger, dependency-trace, schedule-planner

## Batch 9: cards, media and scroll

- [ ] spotlight-card, tilt-card (Reveal Card), stacked-cards, sticky-pages, story-cards
- [ ] stack-unfold, folder-cards (macOS Folder Cards idea), circular-orbit, depth-corridor

## Batch 10: objects and moments

- [ ] bookshelf, photo-box, package-box, receipt-printer, matrix-clock (Airport Matrix Clock)
- [ ] code-deck (Code Snippet Deck), text-scramble, velocity-text (skew, not letter-spacing), intro-loader, not-found

## Left out

- Against CLAUDE.md §2: Rainbow Button, Neon Edge Button, Meteors, Sparkles Core, Shooting Stars,
  Glitch Text, Glyph Matrix, Speed Warp, Dot Shader, Dot Field, Morphing Blob, Thinking Orb,
  Orbital Loading Ring, Gravity Particle Burst, Particle Delete, AI Image Reveal, Wave Transition,
  Car Smoke Page Transition, Rocket Party Popper, Gooey Menu.
- Novelty objects outside the library's purpose: Butterfly, Evil Eye, Nimbu Mirchi.
- Already covered: Floating Action Dock and Small Floating Dock (dock), Animated Number Morph
  (rolling-number), Dynamic Island (status-pill), Stat Card and Metric HUD (metrics-overview),
  Sidebar (dashboard-shell).
