/**
 * Every component in the library, grouped by category. The gallery page and
 * the demo pages read from here so names and descriptions stay in one place.
 */

export const categories = [
  { id: "controls", name: "Controls", blurb: "Inputs that answer back the moment you touch them." },
  { id: "forms", name: "Forms", blurb: "Fields that answer quickly and never shove the layout." },
  { id: "navigation", name: "Navigation", blurb: "Ways around that follow your hand." },
  { id: "cards-media", name: "Cards & media", blurb: "Surfaces you can pick up, throw and bring back." },
  { id: "text", name: "Text", blurb: "Type and numbers that move at reading pace." },
  { id: "scroll", name: "Scroll", blurb: "Storytelling driven by the scroll bar, not a timer." },
  { id: "feedback", name: "Feedback", blurb: "Status that stays small until you want more." },
  { id: "overlays", name: "Overlays", blurb: "Layers that come from where they belong and go back there." },
  { id: "blocks", name: "App blocks", blurb: "Realistic product surfaces built from the primitives." },
  { id: "data", name: "Data", blurb: "Charts and tables you can read with a pointer or the keyboard." },
  { id: "ai", name: "AI", blurb: "Conversations and agents that show their work without showing off." },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export interface RegistryEntry {
  slug: string;
  name: string;
  description: string;
  category: CategoryId;
}

export const registry = [
  {
    slug: "segmented-control",
    name: "Segmented Control",
    description: "Mutually exclusive options with one surface that glides to your choice.",
    category: "controls",
  },
  {
    slug: "hold-to-confirm",
    name: "Hold to Confirm",
    description: "Press and hold for irreversible actions. Slow, linear fill; quick release.",
    category: "controls",
  },
  {
    slug: "discover-button",
    name: "Discover Button",
    description: "A call to action whose label rolls over word by word and leans slightly toward your cursor.",
    category: "controls",
  },
  {
    slug: "dock",
    name: "Dock",
    description: "Shortcuts that magnify like a lens under the pointer and part to make room.",
    category: "navigation",
  },
  {
    slug: "swipe-stack",
    name: "Swipe Stack",
    description: "Fling cards to sort them. Velocity decides first; undo brings them back the way they left.",
    category: "cards-media",
  },
  {
    slug: "hover-image",
    name: "Hover Image",
    description: "A typographic index whose rows reveal their image in a frame that trails the pointer and leans with its speed.",
    category: "cards-media",
  },
  {
    slug: "art-gallery",
    name: "Art Gallery",
    description: "Artworks that lift out of the wall into a lightbox and settle back into place when you let go.",
    category: "cards-media",
  },
  {
    slug: "rolling-number",
    name: "Rolling Number",
    description: "Formatted numbers whose changed digits roll into place. Nothing else moves.",
    category: "text",
  },
  {
    slug: "velocity-marquee",
    name: "Velocity Marquee",
    description: "A drifting row that speeds up, stops and reverses with your scrolling.",
    category: "text",
  },
  {
    slug: "flip-text",
    name: "Flip Text",
    description: "One word in a sentence that turns over to the next, without the line ever changing width.",
    category: "text",
  },
  {
    slug: "text-reel",
    name: "Text Reel",
    description: "Streaming lines that rise in at the bottom while older ones step up and quietly dim.",
    category: "text",
  },
  {
    slug: "reading-reveal",
    name: "Reading Reveal",
    description: "A paragraph that lights up word by word as you scroll through it.",
    category: "scroll",
  },
  {
    slug: "split-showcase",
    name: "Split Showcase",
    description: "A feature list that scrolls past a pinned picture, which changes as each feature reaches the middle of the screen.",
    category: "scroll",
  },
  {
    slug: "draggable-marquee",
    name: "Draggable Marquee",
    description: "A drifting row you can grab and fling; it keeps your momentum, then settles back into its drift.",
    category: "scroll",
  },
  {
    slug: "status-pill",
    name: "Status Pill",
    description: "A compact pill that grows into a card with the details — one surface, never two.",
    category: "feedback",
  },
  {
    slug: "uptime-bars",
    name: "Uptime Bars",
    description: "A service's history as thin daily bars you can read by pointer or arrow key.",
    category: "feedback",
  },
  {
    slug: "dashboard-shell",
    name: "Dashboard Shell",
    description: "An app frame whose sidebar folds into an icon rail without anything inside it moving.",
    category: "blocks",
  },
  {
    slug: "session-list",
    name: "Session List",
    description: "Signed-in devices; signed-out rows fold away and the rest close the gap.",
    category: "blocks",
  },
  {
    slug: "metrics-overview",
    name: "Metrics Overview",
    description: "Stat tiles whose numbers roll and sparklines reshape when you change the range.",
    category: "blocks",
  },
  {
    slug: "button",
    name: "Button",
    description: "Four weights and a loading state that swaps in a spinner without the button changing width.",
    category: "controls",
  },
  {
    slug: "switch",
    name: "Switch",
    description: "A thumb that springs across, stretches with its own speed, and can be dragged.",
    category: "controls",
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    description: "A tick that draws itself along its stroke and retracts faster than it draws.",
    category: "controls",
  },
  {
    slug: "otp-input",
    name: "OTP Input",
    description: "One-time-code boxes over a single real input, with one focus ring that glides along.",
    category: "controls",
  },
  {
    slug: "tabs",
    name: "Tabs",
    description: "An underline that glides to the active tab; panels slide in from the side you moved toward.",
    category: "navigation",
  },
  {
    slug: "accordion",
    name: "Accordion",
    description: "Answers that wipe open while the questions below glide down with them.",
    category: "navigation",
  },
  {
    slug: "toast",
    name: "Toast",
    description: "Notifications that stack, fan out when you reach for them, and swipe away.",
    category: "feedback",
  },
  {
    slug: "skeleton",
    name: "Skeleton",
    description: "Placeholders with a quiet sweep that resolve into content without a gap.",
    category: "feedback",
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    description: "A short description that grows out of the side of its trigger.",
    category: "overlays",
  },
  {
    slug: "sheet",
    name: "Sheet",
    description: "A panel that slides in from an edge and can be dragged back out.",
    category: "overlays",
  },
  {
    slug: "select",
    name: "Select",
    description: "A list that grows out of its trigger, with one highlight gliding between options.",
    category: "forms",
  },
  {
    slug: "combobox",
    name: "Combobox",
    description: "Type to filter; matches are underlined in place and the highlight follows your arrows.",
    category: "forms",
  },
  {
    slug: "text-field",
    name: "Text Field",
    description: "A focus ring that settles onto the field, and errors that never push the form around.",
    category: "forms",
  },
  {
    slug: "date-picker",
    name: "Date Picker",
    description: "A date field whose calendar grows out of it and hands focus back when you pick.",
    category: "forms",
  },
  {
    slug: "calendar",
    name: "Calendar",
    description: "Months slide in from where you're heading; ranges preview as you choose the end.",
    category: "forms",
  },
  {
    slug: "file-upload",
    name: "File Upload",
    description: "Drop files; rows arrive in place, progress eases forward, and finished rows draw a tick.",
    category: "forms",
  },
  {
    slug: "stepper",
    name: "Stepper",
    description: "Each finished step draws its tick and fills the line to the next.",
    category: "forms",
  },
  {
    slug: "drag-to-confirm",
    name: "Drag to Confirm",
    description: "Slide all the way to pay; let go early and it springs back.",
    category: "controls",
  },
  {
    slug: "rotary-dial",
    name: "Rotary Dial",
    description: "Turn it like hardware: it follows your hand, carries a flick, and settles on a step.",
    category: "controls",
  },
  {
    slug: "magnetic-button",
    name: "Magnetic",
    description: "Buttons that lean toward your pointer through a spring, and let go the same way.",
    category: "controls",
  },
  {
    slug: "ripple-button",
    name: "Ripple Button",
    description: "A ring of light spreads from the exact point you pressed.",
    category: "controls",
  },
  {
    slug: "status-button",
    name: "Status Button",
    description: "Idle, saving, saved or failed, told by one button that never changes width.",
    category: "controls",
  },
  {
    slug: "split-button",
    name: "Split Button",
    description: "A main action fused to a chevron whose menu grows from its corner.",
    category: "controls",
  },
  {
    slug: "expanding-icon-button",
    name: "Expanding Icon Button",
    description: "A round icon that opens into a labelled pill without nudging anything around it.",
    category: "controls",
  },
  {
    slug: "morphing-icon",
    name: "Morphing Icon",
    description: "Icons that twist into each other: copy to copied, play to pause.",
    category: "controls",
  },
  {
    slug: "menu-toggle",
    name: "Menu Toggle",
    description: "Three bars that slide together and cross into a close mark.",
    category: "navigation",
  },
  {
    slug: "badge",
    name: "Badge",
    description: "Small labels with a slow live ping, and chips that fold away when removed.",
    category: "feedback",
  },
  {
    slug: "alert",
    name: "Alert",
    description: "Calm inline messages that settle out of the way when dismissed.",
    category: "feedback",
  },
  {
    slug: "loader",
    name: "Loader",
    description: "A spinner, dots and an indeterminate bar, all quiet and transform-only.",
    category: "feedback",
  },
  { slug: "breadcrumb", name: "Breadcrumb", description: "A trail with a gliding hover surface that folds long paths behind “…”.", category: "navigation" },
  { slug: "pill-nav", name: "Pill Nav", description: "Links in a translucent pill; the current page glides to the next.", category: "navigation" },
  { slug: "pagination", name: "Pagination", description: "Page numbers whose indicator slides, in a row that never changes length.", category: "navigation" },
  { slug: "floating-navbar", name: "Floating Navbar", description: "A glass pill that slips away as you read and returns when you scroll up.", category: "navigation" },
  { slug: "scroll-progress-nav", name: "Scroll Progress Nav", description: "A reading-progress pill that grows into the table of contents.", category: "navigation" },
  { slug: "mega-menu", name: "Mega Menu", description: "One panel that reshapes itself as you move between sections.", category: "navigation" },
  { slug: "branching-menu", name: "Branching Menu", description: "Submenus that slide in place, like drilling into a folder.", category: "navigation" },
  { slug: "command-menu", name: "Command Menu", description: "A fast, quiet palette: ⌘K, type, Enter.", category: "navigation" },
  { slug: "expanding-search", name: "Expanding Search", description: "A search icon that unfolds into a field without moving its neighbours.", category: "navigation" },
  { slug: "selection-bar", name: "Selection Bar", description: "Bulk actions that rise from the bottom edge when you select something.", category: "navigation" },
  { slug: "dialog", name: "Dialog", description: "A centred modal that settles in from a hair smaller. Solid, no bounce.", category: "overlays" },
  { slug: "morphing-dialog", name: "Morphing Dialog", description: "A card that grows into a dialog and shrinks back into itself.", category: "overlays" },
  { slug: "peek-card", name: "Peek Card", description: "A rich preview that grows out of a link after a short hover.", category: "overlays" },
  { slug: "product-tour", name: "Product Tour", description: "A window and a card that glide together from feature to feature.", category: "overlays" },
  { slug: "focus-mode", name: "Focus Mode", description: "Point at one item and its neighbours quietly step back.", category: "overlays" },
  { slug: "density-lens", name: "Density Lens", description: "A spring-smoothed magnifier for dense charts and fine print.", category: "overlays" },
  { slug: "notification-bell", name: "Notification Bell", description: "A bell that swings once for new news, with a rolling count.", category: "overlays" },
  { slug: "avatar-stack", name: "Avatar Stack", description: "Overlapping faces that fan out when you point at them.", category: "overlays" },
  { slug: "pull-to-refresh", name: "Pull to Refresh", description: "Pull a list down, feel it resist, let go to refresh.", category: "overlays" },
  { slug: "cursor-follower", name: "Cursor Follower", description: "A soft ring that trails the mouse and grows around links.", category: "overlays" },
  { slug: "bar-chart", name: "Bar Chart", description: "Columns that rise into place on first view; point or arrow to read them.", category: "data" },
  { slug: "donut-chart", name: "Donut Chart", description: "A ring that draws itself around; the active slice eases outward.", category: "data" },
  { slug: "funnel-chart", name: "Funnel Chart", description: "Stages that narrow as people drop off, with step conversion.", category: "data" },
  { slug: "area-chart", name: "Area Chart", description: "A line that sweeps in and a crosshair that glides between points.", category: "data" },
  { slug: "live-line-chart", name: "Live Line Chart", description: "A line that streams in steadily, and pauses when you need it to.", category: "data" },
  { slug: "activity-heatmap", name: "Activity Heatmap", description: "Months of activity as weeks of cells, readable by keyboard.", category: "data" },
  { slug: "candlestick-chart", name: "Candlestick Chart", description: "Hand-drawn OHLC candles; direction shown by shape, not colour.", category: "data" },
  { slug: "data-table", name: "Data Table", description: "Sort, filter and select, with rows that glide to their new places.", category: "data" },
  { slug: "expandable-row", name: "Expandable Rows", description: "Rows that unroll a detail panel while the rest make room.", category: "data" },
  { slug: "comparison-table", name: "Comparison Table", description: "Plans side by side; the highlight glides to the one you pick.", category: "data" },
  { slug: "earnings", name: "Earnings", description: "Scrub across the week and the total rolls to that day.", category: "blocks" },
  { slug: "traffic-card", name: "Traffic Card", description: "Where visitors came from, in one bar that reshapes with the range.", category: "blocks" },
  { slug: "wallet-card", name: "Wallet Card", description: "A card that leans toward you, turns over, and hides its balance.", category: "blocks" },
  { slug: "wallet-pouch", name: "Wallet Pouch", description: "Cards tucked in a pouch that rise out, fanned, when you reach for them.", category: "blocks" },
  { slug: "profile-card", name: "Profile Card", description: "A person at a glance, with a follow that rolls the count by one.", category: "blocks" },
  { slug: "pricing", name: "Pricing", description: "Plans with a monthly/yearly switch; only the changing digits move.", category: "blocks" },
  { slug: "faq", name: "FAQ", description: "Questions you can filter and search; the ones that stay glide into place.", category: "blocks" },
  { slug: "login", name: "Login", description: "A sign-in form whose one button tells the whole story.", category: "blocks" },
  { slug: "sign-up", name: "Sign Up", description: "A password meter that fills as its checklist ticks itself off.", category: "blocks" },
  { slug: "payment-status", name: "Payment Status", description: "One surface from processing to a drawn tick and receipt, or a clear decline.", category: "blocks" },
  { slug: "prompt-input", name: "Prompt Input", description: "A composer that grows with your words; Send turns into Stop while it answers.", category: "ai" },
  { slug: "model-picker", name: "Model Picker", description: "Switch models from a list that grows out of its trigger; the name rolls over.", category: "ai" },
  { slug: "ai-response", name: "AI Response", description: "Streamed words settle in quietly; the actions wait until the answer is done.", category: "ai" },
  { slug: "chat", name: "Chat", description: "A thread that follows new messages only while you're at the bottom.", category: "ai" },
  { slug: "agent-activity", name: "Agent Activity", description: "An agent's steps as it works, folding into one line when it's done.", category: "ai" },
  { slug: "activity-feed", name: "Activity Feed", description: "Team activity that never shifts what you're reading; new items wait behind a pill.", category: "blocks" },
  { slug: "interactive-timeline", name: "Interactive Timeline", description: "Drag or fling through the years; the nearest one snaps to the centre.", category: "blocks" },
  { slug: "recovery-ledger", name: "Recovery Ledger", description: "Recently deleted, with time left to change your mind. Restored rows slide home.", category: "blocks" },
  { slug: "dependency-trace", name: "Dependency Trace", description: "Point at a service and the path it depends on draws itself in.", category: "blocks" },
  { slug: "schedule-planner", name: "Schedule Planner", description: "Pick up an event, drop it in a new slot, and it springs into place.", category: "blocks" },
] as const satisfies readonly RegistryEntry[];

export type ComponentSlug = (typeof registry)[number]["slug"];

export function getEntry(slug: ComponentSlug): RegistryEntry {
  const entry = registry.find((e) => e.slug === slug);
  if (!entry) throw new Error(`Unknown component: ${slug}`);
  return entry;
}

export function getCategory(id: CategoryId) {
  const category = categories.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

/** Categories that have at least one component, each with its entries, in gallery order. */
export function groupedRegistry() {
  return categories
    .map((category) => ({
      ...category,
      entries: registry.filter((entry) => entry.category === category.id),
    }))
    .filter((group) => group.entries.length > 0);
}
