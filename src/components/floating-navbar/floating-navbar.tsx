"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useId, useRef, useState, type ComponentPropsWithoutRef, type ReactNode, type RefObject } from "react";
import { MenuToggle } from "@/components/menu-toggle";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale } from "@/lib/motion/tokens";

export interface NavLink {
  label: string;
  href: string;
}

export interface FloatingNavbarProps extends Omit<ComponentPropsWithoutRef<"header">, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> {
  /** Brand mark or name, on the start side. */
  brand: ReactNode;
  links: NavLink[];
  /** Call to action on the end side (e.g. a Button). */
  action?: ReactNode;
  /** Scroll container to watch; defaults to the window. */
  container?: RefObject<HTMLElement | null>;
  /** Hide while scrolling down, show on any scroll up. Default `true`. */
  hideOnScroll?: boolean;
}

/**
 * A translucent pill navbar that floats over the page, slips away while you
 * read downward and comes back the moment you scroll up. On narrow screens
 * the links fold into a menu that grows from the bar.
 */
export function FloatingNavbar({ brand, links, action, container, hideOnScroll = true, className, ...rest }: FloatingNavbarProps) {
  const { reduced } = useMotionPreference();
  const { scrollY } = useScroll(container ? { container } : undefined);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const anchor = useRef(0);
  const menuId = useId();

  // Direction with a little hysteresis, so small jitters don't flicker the bar.
  useMotionValueEvent(scrollY, "change", (y) => {
    if (!hideOnScroll || open) return;
    const delta = y - anchor.current;
    if (y < distance.navHideAfter) {
      setHidden(false);
      anchor.current = y;
    } else if (Math.abs(delta) > distance.navHideDelta) {
      setHidden(delta > 0);
      anchor.current = y;
    }
  });

  const show = !hidden || open;
  const from = reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, y: -4 };

  return (
    <motion.header
      data-state={show ? "shown" : "hidden"}
      className={cn("sticky top-3 z-40 mx-auto w-full max-w-3xl px-3", className)}
      initial={false}
      animate={reduced ? { opacity: show ? 1 : 0 } : { y: show ? 0 : "-140%" }}
      transition={{ duration: reduced ? dur.fast : dur.base, ease: ease.drawer }}
      // Hidden bars must not take focus: they come back on scroll up.
      inert={!show || undefined}
      {...rest}
    >
      <nav
        aria-label="Main"
        className="relative flex h-14 items-center justify-between gap-4 rounded-full border border-su-border bg-su-surface/75 ps-5 pe-1.5 shadow-su-md backdrop-blur-[20px] backdrop-saturate-[1.4] supports-[not(backdrop-filter:blur(1px))]:bg-su-surface"
      >
        <span className="text-sm font-semibold">{brand}</span>
        <ul className="hidden items-center gap-1 sm:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="inline-flex min-h-10 items-center rounded-full px-3 text-sm text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          {action && <span className="hidden sm:inline-flex">{action}</span>}
          <span className="sm:hidden">
            <MenuToggle open={open} onOpenChange={setOpen} aria-controls={menuId} />
          </span>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              id={menuId}
              className="absolute inset-x-0 top-full mt-2 origin-top rounded-su-xl border border-su-border bg-su-surface p-2 shadow-su-md sm:hidden"
              initial={from}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
              exit={{ ...from, transition: { duration: exitDur(dur.base), ease: ease.out } }}
            >
              <ul>
                {links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-su-md px-3 text-sm outline-none hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              {action && <div className="mt-2 border-t border-su-border p-2">{action}</div>}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
