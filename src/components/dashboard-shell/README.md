# DashboardShell

An app frame: a sidebar of sections and destinations, a top bar with the page title, and a plain
content slot. The sidebar folds into an icon rail without anything inside it moving.

## Spec

**At rest (expanded).** A 240px sidebar on `--su-bg`: brand row (same height as the top bar),
labelled sections of nav items (20px icon, label, optional count), optional footer (account). The
active item sits on a soft raised surface (`--su-surface`, `--su-shadow-sm`) and reads in `--su-fg`;
others are `--su-muted`. The content column has a 1px `--su-border` hairline on its leading edge, a
56px top bar (sidebar toggle, title, optional actions) and the children below, scrolling on their own.

**Changing page.** The surface glides to the new item (`layoutId`, `spring.snappy`); label colours
cross at `dur.fast` / `ease.standard`; press scales the item to `scale.press` for `dur.instant`.

**Collapsing.** The sidebar's grid column switches from 240px to the 64px rail in one frame (no
width animation). Visually:

- the sidebar panel keeps its full width and is revealed through `clip-path: inset()`, which
  animates between the rail and the full panel (`dur.slow`, `ease.drawer`);
- the content column slides by the same distance with a position-only layout animation (a
  transform), on the same timing, so its hairline edge and the clip edge move as one;
- labels, counts, section titles and the brand name fade (`exitDur(dur.fast)` out, `dur.fast` in,
  `ease.out`). Icons never move: they are centred on the rail in both states;
- the active surface resizes to the rail with the same layout timing.

**Collapsed tooltips.** Hovering (fine pointers only) or keyboard-focusing an item shows its label in a
small tooltip beside the rail: in at `dur.fast` from `scale.enter`, gliding between items with
`spring.snappy` instead of re-appearing. Escape dismisses it.

**Patterns.** Layout and shared elements (§4), clip-path instead of width (§4), press (§4).
Tokens: `spring.snappy`, `dur.instant|fast|slow`, `ease.drawer|out|standard`, `exitDur`,
`scale.press`, `scale.enter`.

### API

```tsx
<DashboardShell
  brand={{ name: "Tally", mark: <TallyMark /> }}
  sections={[
    { items: [{ value: "inbox", label: "Inbox", icon: <InboxIcon />, badge: 4 }] },
    { label: "Projects", items: [{ value: "web", label: "Web app", icon: <Dot /> }] },
  ]}
  defaultValue="inbox"
  actions={<button>New issue</button>}
>
  <IssueList />
</DashboardShell>
```

| Prop | Type | Notes |
|---|---|---|
| `sections` | `DashboardNavSection[]` | `{ label?, items: { value, label, icon, badge?, href? }[] }`. |
| `value` / `defaultValue` / `onValueChange` | `string` | Active item, controlled or uncontrolled. |
| `collapsed` / `defaultCollapsed` / `onCollapsedChange` | `boolean` | Rail state, controlled or uncontrolled. |
| `brand` | `{ name: string; mark: ReactNode }` | Top of the sidebar. |
| `footer` | `ReactNode` | Bottom of the sidebar; lay it out so its leading 64px reads alone. |
| `title` | `ReactNode` | Top bar title. Defaults to the active item's label. |
| `titleAs` | `"h1" \| "h2"` | Title heading level. Default `h2`. |
| `actions` | `ReactNode` | Trailing top-bar content. |
| `navLabel` | `string` | Accessible name of the `nav`. Default `"Main"`. |
| `children` | `ReactNode` | Page content. A plain slot; no assumptions about what goes in it. |
| `className`, rest | | Spread on the root `div`. |

Items with `href` render as links (selection still updates, so routers can follow); others render as
buttons.

### Edge cases

- **No active value / unknown value:** no surface; title falls back to empty unless `title` is set.
- **One item, many items:** the nav scrolls on its own if taller than the shell.
- **Long labels:** truncate with an ellipsis; the tooltip shows the full label.
- **Fast repeated toggling or clicking:** clip, layout and indicator retarget from where they are;
  exactly one surface and at most one tooltip ever exist.
- **Resize:** nothing is measured except the hovered item's offset for the tooltip.
- **RTL:** layout is logical; the clip inset is applied from the inline-end side.
- **SSR:** first render already has the right column width and clip for `defaultCollapsed`; no
  animation on load.

### Accessibility

`nav` landmark (`navLabel`) containing the sections; section titles label their lists. The active
item has `aria-current="page"`. Labels stay in the DOM when collapsed (faded, clipped) so every item
keeps its accessible name; the tooltip is a visual duplicate and is `aria-hidden`. The toggle is a
button named "Sidebar" with `aria-expanded` and `aria-controls` pointing at the sidebar panel. Items
and toggle are ≥ 44px and show a `:focus-visible` ring. The title is a heading (`titleAs`).

**Reduced motion:** clip, content slide and surface move instantly; labels and tooltip still fade at
`dur.fast`. No press scale.

### Acceptance checks

1. Renders a `nav` landmark; exactly the active item has `aria-current="page"`. *(unit)*
2. Clicking an item selects it, calls `onValueChange` once, updates the title; controlled mode only
   reports. *(unit)*
3. The toggle has `aria-expanded` + `aria-controls` → the panel; toggling calls `onCollapsedChange`;
   controlled mode only reports. *(unit)*
4. When collapsed, items keep their accessible names. *(unit)*
5. Collapsed: focusing an item shows one tooltip with its label; Escape hides it; no tooltip when
   expanded. *(unit)*
6. Exactly one active surface after rapid changes. *(unit)*
7. The collapsed panel is clipped with `clip-path: inset()`, never resized (server render + reduced
   motion). *(unit)*
8. Keyboard walkthrough: Tab reaches toggle and items, Enter collapses and selects, focus ring
   visible. *(e2e)*
9. Collapse animates only `clip-path` and `transform`; panel width is constant. *(e2e)*

## Notes

- Local constants (layout, not motion): `SIDEBAR_WIDTH = 240`, `RAIL_WIDTH = 64`.
- `SURFACE_RADIUS = 12` mirrors `--su-radius-md` for motion's radius correction during the surface's
  layout animation; `radius` in tokens has no `md` yet. Proposed token: `radius.md`.
- Perf: a change is one React render; clip, slide and surface run in motion values.
