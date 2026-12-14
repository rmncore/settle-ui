/**
 * Motion tokens — the single source of truth for timing in settle-ui.
 * Mirrored as CSS variables in `src/styles/motion.css`. Components import
 * these; they never inline numbers. New values get a name and a reason.
 */

type Bezier = readonly [number, number, number, number];

export const ease = {
  /** Enter / exit (default). */
  out: [0.23, 1, 0.32, 1],
  /** Moving or morphing while visible. */
  inOut: [0.77, 0, 0.175, 1],
  /** Hover, colour. */
  standard: [0.25, 0.1, 0.25, 1],
  /** Sheets, drawers, mobile menus. */
  drawer: [0.32, 0.72, 0, 1],
} as const satisfies Record<string, Bezier>;

/** Durations in seconds. */
export const dur = {
  /** Press feedback. */
  instant: 0.1,
  /** Hover, small popovers, reduced-motion fades. */
  fast: 0.16,
  /** Dropdowns, content swaps. */
  base: 0.24,
  /** Modals, sheets, toasts. */
  slow: 0.4,
  /** Marketing-only moments. */
  scene: 0.7,
  /**
   * Hold-to-confirm fill. User-driven, so it runs deliberately slow and
   * linear: the user is watching their own progress, not waiting on UI.
   */
  hold: 2,
} as const;

export const spring = {
  /** Snaps, carousels, toggles. */
  snappy: { type: "spring", duration: 0.35, bounce: 0.1 },
  /** Playful or "alive" elements, drag release. */
  soft: { type: "spring", duration: 0.5, bounce: 0.2 },
  /** Layout / shared-element morphs. */
  layout: { type: "spring", duration: 0.45, bounce: 0.08 },
} as const;

/**
 * The same springs for `useSpring`. `useSpring` hands options straight to the spring generator,
 * which reads `duration` in milliseconds (`animate()` converts seconds for you; `useSpring` does
 * not). Passing `spring.*` to `useSpring` gives a ~10ms spring — effectively 1:1 following.
 */
const toFollow = (s: { duration: number; bounce: number }) => ({
  type: "spring" as const,
  duration: s.duration * 1000,
  bounce: s.bounce,
});
export const follow = {
  snappy: toFollow(spring.snappy),
  soft: toFollow(spring.soft),
  layout: toFollow(spring.layout),
} as const;

/** Stagger offsets in seconds. `cap`: the last sibling starts within this. */
export const stagger = { tight: 0.03, base: 0.05, loose: 0.08, cap: 0.4 } as const;

/** Dwell times for content that cycles on its own, in seconds. */
export const cycle = {
  /** How long each word in a flip-text rests: long enough to read twice. */
  flip: 2.6,
  /** One pass of a skeleton's light sweep: slow enough to read as "waiting", not "busy". */
  sweep: 1.6,
  /** One turn of a loading spinner. */
  spin: 0.8,
  /** One blink of a drawn text caret, matching the platform's ~1s rhythm. */
  caret: 1,
  /** One wave of the three-dot loader. */
  dots: 1.2,
  /** One pass of the indeterminate bar loader. */
  bar: 1.4,
  /** One ping of a "live" badge dot. Slow, so it reads as alive rather than alarming. */
  ping: 2,
  /** One new point on a live chart; the line scrolls one slot per tick, linearly. */
  liveTick: 1,
} as const;

/** Waits before something appears on its own, in seconds. */
export const delay = {
  /** Hover time before a tooltip opens, so passing over a toolbar doesn't flash tips. */
  tooltip: 0.4,
  /** Once one tooltip has closed, others open instantly for this long (scanning a toolbar). */
  tooltipSkip: 0.3,
} as const;

/** Toasts. */
export const toastTokens = {
  /** Default seconds on screen; ones with an action get `durationAction`. */
  duration: 5,
  /** Long enough to read the message and reach the Undo button. */
  durationAction: 8,
  /** How far each older toast peeks out above the one in front, in px. */
  peek: 10,
  /** Scale lost per step back in the collapsed stack. */
  scaleStep: 0.05,
  /** Toasts drawn in the collapsed stack; older ones wait out of sight. */
  visible: 3,
  /** Gap between toasts when the stack is expanded, in px. */
  gap: 8,
} as const;

/** Thumb stretch for switches: driven by the thumb's own velocity. */
export const stretch = {
  /** Thumb speed (px/s) that reaches full stretch. A 20px spring peaks near this. */
  velocity: 400,
  /** Extra width at full stretch, as a fraction of the thumb. */
  max: 0.3,
} as const;

/** Travel for text that rises in/out, as a fraction of its own line height. */
export const travel = {
  /** Flipping words: enough to read as a turn, not a slide. */
  flip: 0.4,
  /** Streaming lines entering from below. */
  lineIn: 0.6,
  /** Lines leaving at the top. */
  lineOut: 0.5,
} as const;

/** Scale values. */
export const scale = {
  /** Pressable elements while pressed. */
  press: 0.97,
  /** Starting scale for entering surfaces (never 0). */
  enter: 0.96,
} as const;

/** Distances in px. */
export const distance = {
  /** Blur applied to the outgoing layer of a crossfade to hide the overlap. */
  crossfadeBlur: 2,
  /** How far an arrow icon nudges forward on hover. */
  nudge: 3,
  /** How far one arrow-key press glides a draggable row. */
  marqueeNudge: 160,
  /** Slide distance when stepping between items in a lightbox. */
  navSlide: 64,
  /** Incoming tab panel offset, toward the direction of travel. */
  tabSlide: 12,
  /** Tooltip travel away from its trigger while appearing. */
  tooltipOffset: 4,
  /** Peak sideways travel of an "invalid" shake. */
  shake: 6,
  /** A new character settling into an input box. */
  charRise: 4,
  /** Scroll depth before a hide-on-scroll header may hide. */
  navHideAfter: 80,
  /** Scroll movement in one direction needed to flip a header between shown and hidden. */
  navHideDelta: 6,
  /** How far each avatar in a stack moves apart when the stack is hovered. */
  avatarSpread: 10,
  /** Pull distance (after resistance) that triggers a refresh, and where the list rests while refreshing. */
  pullRefresh: 64,
  /** Bell swing when new notifications arrive, in degrees. */
  bellSwing: 14,
  /** Cursor follower ring diameter at rest and over a target. */
  cursorRing: 28,
  cursorRingTarget: 56,
} as const;

/** Opacity levels. */
export const opacity = {
  /** Unread words in a reading reveal: present enough to scan, clearly "not yet". */
  dim: 0.18,
  /** Recent-but-not-newest lines in a stream. */
  recent: 0.56,
  /** The oldest visible lines in a stream. */
  faded: 0.28,
  /** Inactive paragraphs that should still read as context (dim is too faint for blocks of text). */
  subdued: 0.32,
} as const;

/** Drag, swipe and fling thresholds (CLAUDE.md §4). */
export const gesture = {
  /** Release velocity (px/s) that counts as a fling — decided before distance. */
  flingVelocity: 450,
  /** Fraction of an element's size that dismisses on a slow release. */
  dismissDistance: 0.4,
  /** Movement (px) after which a release no longer counts as a click. */
  clickSlop: 5,
  /** Resistance applied past natural limits. */
  rubberBand: 0.35,
  /** Momentum projection factor: velocity × this before snapping. */
  momentum: 0.2,
  /** Max tilt (deg) for pointer- or drag-driven rotation. */
  maxTilt: 8,
  /** Movement (px) before a press becomes a drag. */
  dragStart: 6,
  /** Recent pointer samples (ms) used to measure release velocity. */
  velocityWindow: 100,
  /** Horizontal pointer speed (px/s) that reaches full `maxTilt`. */
  tiltVelocity: 1200,
  /** Smallest scale a dragged-to-dismiss surface shrinks to. */
  dragScaleMin: 0.88,
  /** Drag distance (px) over which that shrink (and its scrim fade) completes. */
  dragRange: 480,
  /** Slide-to-confirm: fraction of the track that counts as "all the way". */
  confirmAt: 0.9,
} as const;

/** Rotary dial. */
export const dial = {
  /** Degrees from minimum to maximum; the gap at the bottom holds the readout. */
  sweep: 270,
} as const;

/** Magnetic pull toward the pointer. */
export const magnetic = {
  /** Fraction of the pointer's offset from centre that the element follows. */
  pull: 0.2,
  /** Max offset in px: a lean, not a chase. */
  max: 4,
  /** Magnetic buttons pull harder: the effect is the point. */
  buttonPull: 0.3,
  /** Max offset for magnetic buttons, in px. */
  buttonMax: 10,
} as const;

/** Pointer-driven magnification (dock). */
export const magnify = {
  /** Peak scale under the pointer. Large enough to read as "lens", not "zoom". */
  scale: 1.6,
  /** Influence radius in item widths; cosine falloff to 0 at this distance. */
  radius: 2.5,
} as const;

/** Constant motion speeds in px/s. */
export const speed = {
  /** Base marquee speed: readable while moving. */
  marquee: 48,
  /** How strongly scroll velocity (px/s) multiplies marquee speed. */
  marqueeVelocityGain: 0.004,
  /** Upper bound on the velocity multiplier so fast flicks stay legible. */
  marqueeMaxBoost: 4,
} as const;

/**
 * Radii in px for surfaces whose radius motion must correct during layout
 * animations (it needs numbers, not CSS variables). Mirrors `--su-radius-*`.
 */
export const radius = {
  md: 12,
  lg: 18,
  xl: 28,
  pill: 9999,
} as const;

/** AI and activity surfaces (chat, feeds, ledgers, planners). */
export const activity = {
  /** Distance from the bottom (px) within which a thread keeps following new messages. */
  stickToBottom: 64,
  /** Seconds a just-arrived feed item keeps its accent wash before it fades out. */
  freshHold: 1.6,
  /** How far (px) a restored ledger row travels toward the start edge as it leaves. */
  restoreSlide: 24,
  /** How far (px) a new chat message rises from the composer. */
  messageRise: 12,
  /** Seconds a "Copied" confirmation stays before the copy button returns. */
  copiedHold: 2,
} as const;

/** App blocks (wallets, cards, account forms). */
export const block = {
  /** Perspective (px) for cards that tilt or flip in 3D: deep enough that a flip doesn't balloon toward you. */
  perspective: 1200,
  /** How far (px) each card rises out of a wallet pouch when it opens, per step from the front. */
  pouchRise: 36,
  /** How far (px) the cards peek above the pouch while it is closed, per step from the front. */
  pouchPeek: 7,
  /** Extra rise (px) for the selected card, so the choice reads at a glance. */
  pouchLift: 14,
  /** Fan rotation (deg) between neighbouring cards in an open pouch. */
  pouchFan: 1.5,
} as const;

/** Exit duration from an enter duration: exits are ~25% shorter. */
export const exitDur = (enter: number) => enter * 0.75;
