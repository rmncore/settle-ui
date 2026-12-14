"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, radius, scale, spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

/** Expanded sidebar width in px (layout, not motion). */
const SIDEBAR_WIDTH = 240;
/** Collapsed icon-rail width in px; icons are centred on it in both states. */
const RAIL_WIDTH = 64;
/**
 * Corner radius of the active surface, mirroring `--su-radius-md`. Motion needs a number to keep
 * corners true while the surface resizes. Proposed token: `radius.md`.
 */
const SURFACE_RADIUS = radius.md;
/** Tooltip height in px, so it can be centred on an item without measuring itself. */
const TOOLTIP_HEIGHT = 32;

export interface DashboardNavItem {
  /** Unique value identifying this destination. */
  value: string;
  /** Visible label; also the accessible name, including when collapsed. */
  label: string;
  /** 20px icon. Decorative: mark it `aria-hidden`. */
  icon: ReactNode;
  /** Optional trailing count or status, hidden with the label when collapsed. */
  badge?: ReactNode;
  /** Renders the item as a link. Selection still updates so a router can follow. */
  href?: string;
}

export interface DashboardNavSection {
  /** Optional section title shown above its items. */
  label?: string;
  /** Destinations in this section. */
  items: DashboardNavItem[];
}

export interface DashboardShellProps
  extends Omit<ComponentPropsWithoutRef<"div">, "title" | "defaultValue" | "onChange"> {
  /** Navigation sections, in order. */
  sections: DashboardNavSection[];
  /** Active item value (controlled). Pair with `onValueChange`. */
  value?: string;
  /** Initially active item value (uncontrolled). */
  defaultValue?: string;
  /** Called with the item value whenever the user picks a destination. */
  onValueChange?: (value: string) => void;
  /** Whether the sidebar is collapsed to its icon rail (controlled). */
  collapsed?: boolean;
  /** Whether the sidebar starts collapsed (uncontrolled). */
  defaultCollapsed?: boolean;
  /** Called with the next collapsed state when the user toggles the sidebar. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Product name and mark shown at the top of the sidebar. */
  brand?: { name: string; mark: ReactNode };
  /** Bottom of the sidebar (e.g. account). Its leading 64px is what shows on the rail. */
  footer?: ReactNode;
  /** Top bar title. Defaults to the active item's label. */
  title?: ReactNode;
  /** Heading element for the title, to fit the page's outline. */
  titleAs?: "h1" | "h2";
  /** Trailing content in the top bar (buttons, search). */
  actions?: ReactNode;
  /** Accessible name of the navigation landmark. */
  navLabel?: string;
  /** Page content. */
  children?: ReactNode;
}

interface Tooltip {
  value: string;
  label: string;
  y: number;
}

/**
 * An app frame: sidebar navigation that folds to an icon rail (clip-path, never width), a top bar
 * with the page title, and a plain content slot.
 */
export function DashboardShell({
  sections,
  value: valueProp,
  defaultValue,
  onValueChange,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  brand,
  footer,
  title,
  titleAs: Title = "h2",
  actions,
  navLabel = "Main",
  children,
  className,
  onKeyDown,
  ...rest
}: DashboardShellProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((next: string | undefined) => void) | undefined,
  });
  const [collapsed, setCollapsed] = useControllableState({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const { reduced, canHover } = useMotionPreference();
  const groupId = useId();
  const panelId = useId();
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const [rtl, setRtl] = useState(false);
  const [tip, setTip] = useState<Tooltip | null>(null);

  // What changed last decides how the surface travels: with the sidebar on a collapse, springy on
  // a selection. Derived during render so controlled changes are covered too.
  const [last, setLast] = useState({ collapsed, value, kind: "select" as "select" | "collapse" });
  if (last.collapsed !== collapsed || last.value !== value) {
    setLast({ collapsed, value, kind: last.collapsed !== collapsed ? "collapse" : "select" });
  }

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const isRtl = getComputedStyle(root).direction === "rtl";
    if (isRtl !== rtl) setRtl(isRtl);
    // Re-read on every toggle: the clip side depends on direction, and it is corrected before paint.
  }, [rtl, collapsed]);

  const items = sections.flatMap((s) => s.items);
  const activeItem = items.find((item) => item.value === value);

  const slide = reduced ? { duration: 0 } : { duration: dur.slow, ease: ease.drawer };
  const surfaceTransition = reduced ? { duration: 0 } : last.kind === "collapse" ? slide : spring.snappy;
  const fade = collapsed
    ? { duration: exitDur(dur.fast), ease: ease.out }
    : { duration: dur.fast, ease: ease.out, delay: reduced ? 0 : dur.instant };

  const hidden = SIDEBAR_WIDTH - RAIL_WIDTH;
  const clipPath = !collapsed
    ? "inset(0px 0px 0px 0px)"
    : rtl
      ? `inset(0px 0px 0px ${hidden}px)`
      : `inset(0px ${hidden}px 0px 0px)`;

  const showTip = (item: DashboardNavItem, el: HTMLElement) => {
    const column = columnRef.current;
    if (!collapsed || !column) return;
    const y = el.getBoundingClientRect().top - column.getBoundingClientRect().top + (el.offsetHeight - TOOLTIP_HEIGHT) / 2;
    setTip({ value: item.value, label: item.label, y });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.key === "Escape" && tip) {
      event.stopPropagation();
      setTip(null);
    }
  };

  const tooltip = collapsed ? tip : null;

  return (
    <LayoutGroup id={groupId}>
      <div
        ref={rootRef}
        data-collapsed={collapsed ? "" : undefined}
        onKeyDown={handleKeyDown}
        className={cn("relative flex h-full min-h-0 overflow-hidden bg-su-bg text-su-fg", className)}
        {...rest}
      >
        <div
          ref={columnRef}
          data-dashboard-column=""
          className="relative z-10 shrink-0"
          style={{ width: collapsed ? RAIL_WIDTH : SIDEBAR_WIDTH }}
        >
          <motion.div
            id={panelId}
            data-dashboard-panel=""
            initial={false}
            animate={{ clipPath }}
            transition={slide}
            className="absolute inset-y-0 start-0 flex flex-col bg-su-bg"
            style={{ width: SIDEBAR_WIDTH }}
          >
            {brand && (
              <div className="flex h-14 shrink-0 items-center gap-3 ps-[18px] pe-4">
                <span aria-hidden className="grid size-7 shrink-0 place-items-center">
                  {brand.mark}
                </span>
                <motion.span
                  initial={false}
                  animate={{ opacity: collapsed ? 0 : 1 }}
                  transition={fade}
                  className="truncate text-[15px] font-semibold tracking-tight"
                >
                  {brand.name}
                </motion.span>
              </div>
            )}
            <nav
              aria-label={navLabel}
              onPointerLeave={() => setTip(null)}
              onBlur={(event: FocusEvent<HTMLElement>) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setTip(null);
              }}
              className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
            >
              {sections.map((section, s) => (
                <NavSection
                  key={section.label ?? s}
                  section={section}
                  index={s}
                  baseId={groupId}
                  value={value}
                  collapsed={collapsed}
                  reduced={reduced}
                  fade={fade}
                  surfaceTransition={surfaceTransition}
                  onSelect={(item) => setValue(item.value)}
                  onHover={(item, el) => canHover && showTip(item, el)}
                  onFocusItem={(item, el) => showTip(item, el)}
                />
              ))}
            </nav>
            {footer && <div className="shrink-0 border-t border-su-border p-2">{footer}</div>}
          </motion.div>

          <AnimatePresence>
            {tooltip && (
              <motion.div
                key="tooltip"
                aria-hidden
                data-dashboard-tooltip=""
                initial={{ opacity: 0, scale: reduced ? 1 : scale.enter, y: tooltip.y }}
                animate={{ opacity: 1, scale: 1, y: tooltip.y }}
                exit={{ opacity: 0, scale: reduced ? 1 : scale.enter, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
                transition={{ duration: dur.fast, ease: ease.out, y: reduced ? { duration: 0 } : spring.snappy }}
                className="pointer-events-none absolute start-full top-0 z-20 ms-2 flex items-center whitespace-nowrap rounded-su-sm bg-su-fg px-2.5 text-xs font-medium text-su-bg shadow-su-md origin-left rtl:origin-right"
                style={{ height: TOOLTIP_HEIGHT }}
              >
                {tooltip.label}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.section
          layout="position"
          transition={slide}
          aria-labelledby={titleId}
          className="relative flex min-w-0 flex-1 flex-col border-s border-su-border bg-su-surface"
        >
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-su-border ps-2 pe-4">
            <button
              type="button"
              aria-label="Sidebar"
              aria-expanded={!collapsed}
              aria-controls={panelId}
              onClick={() => setCollapsed(!collapsed)}
              className={cn(
                "grid size-11 shrink-0 cursor-pointer place-items-center rounded-su-md text-su-muted outline-none",
                "transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:text-su-fg",
                "focus-visible:ring-2 focus-visible:ring-su-accent",
              )}
            >
              <SidebarIcon />
            </button>
            <Title id={titleId} className="min-w-0 truncate text-[15px] font-semibold tracking-tight">
              {title ?? activeItem?.label}
            </Title>
            {actions && <div className="ms-auto flex shrink-0 items-center gap-2">{actions}</div>}
          </header>
          <div data-dashboard-content="" className="min-h-0 flex-1 overflow-y-auto">
            {children}
          </div>
        </motion.section>
      </div>
    </LayoutGroup>
  );
}

type Transition = Record<string, unknown>;

function NavSection({
  section,
  index,
  baseId,
  value,
  collapsed,
  reduced,
  fade,
  surfaceTransition,
  onSelect,
  onHover,
  onFocusItem,
}: {
  section: DashboardNavSection;
  index: number;
  baseId: string;
  value: string | undefined;
  collapsed: boolean;
  reduced: boolean;
  fade: Transition;
  surfaceTransition: Transition;
  onSelect: (item: DashboardNavItem) => void;
  onHover: (item: DashboardNavItem, el: HTMLElement) => void;
  onFocusItem: (item: DashboardNavItem, el: HTMLElement) => void;
}) {
  const labelId = `${baseId}-section-${index}`;
  return (
    <div className="mt-4 first:mt-0">
      {section.label && (
        <motion.p
          id={labelId}
          initial={false}
          animate={{ opacity: collapsed ? 0 : 1 }}
          transition={fade}
          className="flex h-8 items-center truncate ps-3.5 text-xs font-medium text-su-muted"
        >
          {section.label}
        </motion.p>
      )}
      <ul aria-labelledby={section.label ? labelId : undefined} className="flex flex-col gap-0.5">
        {section.items.map((item) => (
          <li key={item.value}>
            <NavItem
              item={item}
              active={item.value === value}
              collapsed={collapsed}
              reduced={reduced}
              fade={fade}
              surfaceTransition={surfaceTransition}
              onSelect={onSelect}
              onHover={onHover}
              onFocusItem={onFocusItem}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function NavItem({
  item,
  active,
  collapsed,
  reduced,
  fade,
  surfaceTransition,
  onSelect,
  onHover,
  onFocusItem,
}: {
  item: DashboardNavItem;
  active: boolean;
  collapsed: boolean;
  reduced: boolean;
  fade: Transition;
  surfaceTransition: Transition;
  onSelect: (item: DashboardNavItem) => void;
  onHover: (item: DashboardNavItem, el: HTMLElement) => void;
  onFocusItem: (item: DashboardNavItem, el: HTMLElement) => void;
}) {
  const common = {
    "aria-current": active ? ("page" as const) : undefined,
    "data-value": item.value,
    "data-state": active ? "on" : "off",
    onClick: () => onSelect(item),
    onPointerEnter: (event: PointerEvent<HTMLElement>) => onHover(item, event.currentTarget),
    onFocus: (event: FocusEvent<HTMLElement>) => {
      let visible = true;
      try {
        visible = event.currentTarget.matches(":focus-visible");
      } catch {
        // Selector unsupported: treat focus as keyboard focus.
      }
      if (visible) onFocusItem(item, event.currentTarget);
    },
    whileTap: reduced ? undefined : { scale: scale.press },
    transition: { duration: dur.instant, ease: ease.out },
    className: cn(
      "group relative isolate flex h-11 w-full cursor-pointer items-center gap-3 ps-3.5 pe-3 text-start text-sm font-medium outline-none select-none",
      "transition-colors duration-(--su-dur-fast) ease-su-standard",
      active ? "text-su-fg" : "text-su-muted pointer-fine:hover:text-su-fg",
    ),
  };

  const content = (
    <>
      {active && (
        <motion.span
          layoutId="su-dashboard-surface"
          data-dashboard-surface=""
          aria-hidden
          transition={surfaceTransition}
          className={cn("absolute inset-y-0 start-0 -z-10 bg-su-surface shadow-su-sm", collapsed ? "w-12" : "end-0")}
          style={{ borderRadius: SURFACE_RADIUS }}
        />
      )}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 start-0 rounded-su-md group-focus-visible:ring-2 group-focus-visible:ring-su-accent",
          collapsed ? "w-12" : "end-0",
        )}
      />
      <span aria-hidden data-dashboard-icon="" className="grid size-5 shrink-0 place-items-center">
        {item.icon}
      </span>
      <motion.span
        initial={false}
        animate={{ opacity: collapsed ? 0 : 1 }}
        transition={fade}
        className="flex min-w-0 flex-1 items-center justify-between gap-2"
      >
        <span className="truncate">{item.label}</span>
        {item.badge !== undefined && (
          <span className="shrink-0 text-xs tabular-nums text-su-muted">{item.badge}</span>
        )}
      </motion.span>
    </>
  );

  return item.href ? (
    <motion.a href={item.href} {...common}>
      {content}
    </motion.a>
  ) : (
    <motion.button type="button" {...common}>
      {content}
    </motion.button>
  );
}

function SidebarIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="2.5" />
      <path d="M7.75 4v12" />
    </svg>
  );
}
