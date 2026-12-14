# settle-ui

Open-source motion components for React that feel hand-made: interruptible, driven by input, quiet
by default, and accessible (keyboard, screen readers, reduced motion).

**Live demos:** [settle-ui.pages.dev](https://settle-ui.pages.dev)

## Use a component

Components are copied into your project, not installed as a package. You need React 19,
Tailwind CSS v4 and `motion`:

```sh
npm install motion clsx tailwind-merge
```

Copy `src/styles/motion.css` (tokens) and `src/lib/` once, then copy the folder of each
component you want from `src/components/<name>/`. Each folder's README lists its props.

## Components

Every component links to its spec (README with acceptance checks).

| Category | Component | What it does |
|---|---|---|
| Controls | [Segmented Control](src/components/segmented-control/README.md) | Mutually exclusive options with one surface that glides to your choice. |
| Controls | [Hold to Confirm](src/components/hold-to-confirm/README.md) | Press and hold for irreversible actions. Slow linear fill, quick release. |
| Controls | [Discover Button](src/components/discover-button/README.md) | A call to action whose label rolls over word by word and leans toward your cursor. |
| Navigation | [Dock](src/components/dock/README.md) | Shortcuts that magnify like a lens under the pointer and part to make room. |
| Cards & media | [Swipe Stack](src/components/swipe-stack/README.md) | Fling cards to sort them; undo brings them back the way they left. |
| Cards & media | [Hover Image](src/components/hover-image/README.md) | A typographic index whose rows reveal an image that trails the pointer. |
| Cards & media | [Art Gallery](src/components/art-gallery/README.md) | Artworks that lift into a lightbox and settle back when you let go. |
| Text | [Rolling Number](src/components/rolling-number/README.md) | Formatted numbers whose changed digits roll into place. |
| Text | [Flip Text](src/components/flip-text/README.md) | One word in a sentence turns over to the next without the line changing width. |
| Text | [Text Reel](src/components/text-reel/README.md) | Streaming lines rise in while older ones step up and dim. |
| Text | [Velocity Marquee](src/components/velocity-marquee/README.md) | A drifting row that speeds up, stops and reverses with your scrolling. |
| Scroll | [Reading Reveal](src/components/reading-reveal/README.md) | A paragraph that lights up word by word as you scroll through it. |
| Scroll | [Split Showcase](src/components/split-showcase/README.md) | A feature list scrolling past a pinned picture that changes per feature. |
| Scroll | [Draggable Marquee](src/components/draggable-marquee/README.md) | A drifting row you can grab and fling; it keeps your momentum. |
| Feedback | [Status Pill](src/components/status-pill/README.md) | A compact pill that grows into a card with the details. |
| Feedback | [Uptime Bars](src/components/uptime-bars/README.md) | Daily status bars you can read by pointer or arrow key. |
| App blocks | [Dashboard Shell](src/components/dashboard-shell/README.md) | An app frame whose sidebar folds into an icon rail. |
| App blocks | [Session List](src/components/session-list/README.md) | Signed-in devices; signed-out rows fold away and the rest close the gap. |
| App blocks | [Metrics Overview](src/components/metrics-overview/README.md) | Stat tiles whose numbers roll and sparklines reshape with the range. |
| Controls | [Button](src/components/button/README.md) | Four weights and a loading state that never changes width. |
| Controls | [Switch](src/components/switch/README.md) | A thumb that springs across, stretches with its speed, and can be dragged. |
| Controls | [Checkbox](src/components/checkbox/README.md) | A tick that draws itself and retracts faster than it draws. |
| Controls | [OTP Input](src/components/otp-input/README.md) | Code boxes over one real input, with a gliding focus ring. |
| Navigation | [Tabs](src/components/tabs/README.md) | A gliding underline; panels slide in from the direction of travel. |
| Navigation | [Accordion](src/components/accordion/README.md) | Answers wipe open while the questions below glide down. |
| Feedback | [Toast](src/components/toast/README.md) | Stacked notifications that fan out, pause on hover and swipe away. |
| Feedback | [Skeleton](src/components/skeleton/README.md) | Placeholders that resolve into content without a gap. |
| Overlays | [Tooltip](src/components/tooltip/README.md) | A description that grows out of its trigger's side. |
| Overlays | [Sheet](src/components/sheet/README.md) | A panel from an edge that drags back out. |
| Forms | [Select](src/components/select/README.md) | A list that grows from its trigger with a gliding highlight. |
| Forms | [Combobox](src/components/combobox/README.md) | Type to filter; matches underlined in place. |
| Forms | [Text Field](src/components/text-field/README.md) | A settling focus ring; errors that don't move the form. |
| Forms | [Date Picker](src/components/date-picker/README.md) | A date field whose calendar grows out of it. |
| Forms | [Calendar](src/components/calendar/README.md) | Directional month slides and live range previews. |
| Forms | [File Upload](src/components/file-upload/README.md) | Drop zone and upload rows with easing progress. |
| Forms | [Stepper](src/components/stepper/README.md) | Steps that draw their tick and fill the line onward. |
| Controls | [Drag to Confirm](src/components/drag-to-confirm/README.md) | Slide all the way to confirm; early release springs back. |
| Controls | [Rotary Dial](src/components/rotary-dial/README.md) | A dial with angular momentum that settles on a step. |
| Controls | [Magnetic](src/components/magnetic-button/README.md) | Buttons that lean toward the pointer through a spring. |
| Controls | [Ripple Button](src/components/ripple-button/README.md) | A ring of light from the exact press point. |
| Controls | [Status Button](src/components/status-button/README.md) | Idle → saving → saved/failed in one fixed-width button. |
| Controls | [Split Button](src/components/split-button/README.md) | Main action plus a menu that grows from the chevron. |
| Controls | [Expanding Icon Button](src/components/expanding-icon-button/README.md) | An icon that opens into a labelled pill. |
| Controls | [Morphing Icon](src/components/morphing-icon/README.md) | Icons that twist into each other. |
| Navigation | [Menu Toggle](src/components/menu-toggle/README.md) | Three bars that cross into a close mark. |
| Feedback | [Badge](src/components/badge/README.md) | Labels with a live ping; removable chips. |
| Feedback | [Alert](src/components/alert/README.md) | Calm inline messages with dismiss. |
| Feedback | [Loader](src/components/loader/README.md) | Spinner, dots and bar. |
| Navigation | [Breadcrumb](src/components/breadcrumb/README.md) | Gliding hover surface; long trails fold. |
| Navigation | [Pill Nav](src/components/pill-nav/README.md) | Current page glides between links. |
| Navigation | [Pagination](src/components/pagination/README.md) | Sliding indicator, fixed-length row. |
| Navigation | [Floating Navbar](src/components/floating-navbar/README.md) | Glass pill that hides on scroll down. |
| Navigation | [Scroll Progress Nav](src/components/scroll-progress-nav/README.md) | Progress pill that grows into contents. |
| Navigation | [Mega Menu](src/components/mega-menu/README.md) | One panel that morphs between sections. |
| Navigation | [Branching Menu](src/components/branching-menu/README.md) | Submenus that slide in place. |
| Navigation | [Command Menu](src/components/command-menu/README.md) | ⌘K palette. |
| Navigation | [Expanding Search](src/components/expanding-search/README.md) | Icon that unfolds into a field. |
| Navigation | [Selection Bar](src/components/selection-bar/README.md) | Bulk actions rising from the bottom. |
| Overlays | [Dialog](src/components/dialog/README.md) | A centred modal that settles in from a hair smaller. Solid, no bounce. |
| Overlays | [Morphing Dialog](src/components/morphing-dialog/README.md) | A card that grows into a dialog and shrinks back into itself. |
| Overlays | [Peek Card](src/components/peek-card/README.md) | A rich preview that grows out of a link after a short hover. |
| Overlays | [Product Tour](src/components/product-tour/README.md) | A window and a card that glide together from feature to feature. |
| Overlays | [Focus Mode](src/components/focus-mode/README.md) | Point at one item and its neighbours quietly step back. |
| Overlays | [Density Lens](src/components/density-lens/README.md) | A spring-smoothed magnifier for dense charts and fine print. |
| Overlays | [Notification Bell](src/components/notification-bell/README.md) | A bell that swings once for new news, with a rolling count. |
| Overlays | [Avatar Stack](src/components/avatar-stack/README.md) | Overlapping faces that fan out when you point at them. |
| Overlays | [Pull to Refresh](src/components/pull-to-refresh/README.md) | Pull a list down, feel it resist, let go to refresh. |
| Overlays | [Cursor Follower](src/components/cursor-follower/README.md) | A soft ring that trails the mouse and grows around links. |
| Data | [Bar Chart](src/components/bar-chart/README.md) | Columns that rise into place on first view; point or arrow to read them. |
| Data | [Donut Chart](src/components/donut-chart/README.md) | A ring that draws itself around; the active slice eases outward. |
| Data | [Funnel Chart](src/components/funnel-chart/README.md) | Stages that narrow as people drop off, with step conversion. |
| Data | [Area Chart](src/components/area-chart/README.md) | A line that sweeps in and a crosshair that glides between points. |
| Data | [Live Line Chart](src/components/live-line-chart/README.md) | A line that streams in steadily, and pauses when you need it to. |
| Data | [Activity Heatmap](src/components/activity-heatmap/README.md) | Months of activity as weeks of cells, readable by keyboard. |
| Data | [Candlestick Chart](src/components/candlestick-chart/README.md) | Hand-drawn OHLC candles; direction shown by shape, not colour. |
| Data | [Data Table](src/components/data-table/README.md) | Sort, filter and select, with rows that glide to their new places. |
| Data | [Expandable Rows](src/components/expandable-row/README.md) | Rows that unroll a detail panel while the rest make room. |
| Data | [Comparison Table](src/components/comparison-table/README.md) | Plans side by side; the highlight glides to the one you pick. |
| App blocks | [Earnings](src/components/earnings/README.md) | Scrub across the week and the total rolls to that day. |
| App blocks | [Traffic Card](src/components/traffic-card/README.md) | Where visitors came from, in one bar that reshapes with the range. |
| App blocks | [Wallet Card](src/components/wallet-card/README.md) | A card that leans toward you, turns over, and hides its balance. |
| App blocks | [Wallet Pouch](src/components/wallet-pouch/README.md) | Cards tucked in a pouch that rise out, fanned, when you reach for them. |
| App blocks | [Profile Card](src/components/profile-card/README.md) | A person at a glance, with a follow that rolls the count by one. |
| App blocks | [Pricing](src/components/pricing/README.md) | Plans with a monthly/yearly switch; only the changing digits move. |
| App blocks | [FAQ](src/components/faq/README.md) | Questions you can filter and search; the ones that stay glide into place. |
| App blocks | [Login](src/components/login/README.md) | A sign-in form whose one button tells the whole story. |
| App blocks | [Sign Up](src/components/sign-up/README.md) | A password meter that fills as its checklist ticks itself off. |
| App blocks | [Payment Status](src/components/payment-status/README.md) | One surface from processing to a drawn tick and receipt, or a clear decline. |
| AI | [Prompt Input](src/components/prompt-input/README.md) | A composer that grows with your words; Send turns into Stop while it answers. |
| AI | [Model Picker](src/components/model-picker/README.md) | Switch models from a list that grows out of its trigger; the name rolls over. |
| AI | [AI Response](src/components/ai-response/README.md) | Streamed words settle in quietly; the actions wait until the answer is done. |
| AI | [Chat](src/components/chat/README.md) | A thread that follows new messages only while you're at the bottom. |
| AI | [Agent Activity](src/components/agent-activity/README.md) | An agent's steps as it works, folding into one line when it's done. |
| App blocks | [Activity Feed](src/components/activity-feed/README.md) | Team activity that never shifts what you're reading; new items wait behind a pill. |
| App blocks | [Interactive Timeline](src/components/interactive-timeline/README.md) | Drag or fling through the years; the nearest one snaps to the centre. |
| App blocks | [Recovery Ledger](src/components/recovery-ledger/README.md) | Recently deleted, with time left to change your mind. Restored rows slide home. |
| App blocks | [Dependency Trace](src/components/dependency-trace/README.md) | Point at a service and the path it depends on draws itself in. |
| App blocks | [Schedule Planner](src/components/schedule-planner/README.md) | Pick up an event, drop it in a new slot, and it springs into place. |

Planned additions: [docs/roadmap.md](docs/roadmap.md).

## Stack

React 19 · TypeScript (strict) · Next.js 16 App Router · Tailwind CSS v4 · `motion` v15
(`motion/react`) · Vitest + Testing Library · Playwright.

## Develop

pnpm is pinned via `packageManager`; run it through Corepack:

```sh
corepack pnpm install
corepack pnpm dev          # demo site at http://localhost:3000
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test         # unit + a11y (Vitest)
corepack pnpm e2e          # keyboard, reduced motion, screenshots (Playwright)
corepack pnpm build
```

First e2e run: `corepack pnpm exec playwright install chromium`, then
`corepack pnpm e2e --update-snapshots` to record screenshot baselines.

## Layout

```
src/
  components/<name>/     component, tests, index, README (spec + acceptance checks)
  lib/motion/            tokens.ts (single source of truth), use-motion-preference.ts
  lib/                   cn.ts, use-controllable-state.ts
  styles/motion.css      tokens as CSS variables + Tailwind theme mapping
  registry.ts            component list used by the gallery and demo pages
app/
  page.tsx               gallery
  components/<name>/     full-screen demo (page.tsx + demo.tsx)
e2e/<name>.spec.ts
```

See [CLAUDE.md](CLAUDE.md) for the design and motion principles every component follows.

## Credits

Made by Raman Ransubhe ([@rmncore7](https://x.com/rmncore7) on X).
