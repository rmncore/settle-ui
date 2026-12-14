"use client";

import { animate, motion, useMotionValue, useSpring } from "motion/react";
import {
  Fragment,
  useState,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, follow, magnetic, scale, stagger } from "@/lib/motion/tokens";

const MAGNET_PULL = magnetic.pull;
const MAGNET_MAX = magnetic.max;
const ARROW_NUDGE = distance.nudge;

export interface DiscoverButtonOwnProps {
  /** The label. A string rolls word by word; other content rolls as one piece. */
  children: ReactNode;
  /** Visual weight: `solid` for the primary action, `quiet` for a secondary one. */
  variant?: "solid" | "quiet";
  /** Classes for the root `a` / `button`. */
  className?: string;
}

export type DiscoverButtonProps =
  | (DiscoverButtonOwnProps &
      Omit<ComponentPropsWithoutRef<"a">, keyof DiscoverButtonOwnProps | "href"> & {
        /** Renders a link to this URL. */
        href: string;
      })
  | (DiscoverButtonOwnProps &
      Omit<ComponentPropsWithoutRef<"button">, keyof DiscoverButtonOwnProps> & {
        /** Omit to render a `<button type="button">`. */
        href?: undefined;
      });

const clampMagnet = (v: number) => Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, v * MAGNET_PULL));

function isFocusVisible(el: Element) {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
}

const PRESS_KEYS = new Set(["Enter", " "]);

/** A call-to-action whose label rolls over on hover, with a quiet magnetic lean. */
export function DiscoverButton(props: DiscoverButtonProps) {
  const { children, variant = "solid", className, ...rest } = props;
  const {
    onPointerEnter,
    onPointerLeave,
    onPointerMove,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onFocus,
    onBlur,
    onKeyDown,
    onKeyUp,
    ...elementProps
  } = rest as HTMLAttributes<HTMLElement>;

  const { reduced, canHover } = useMotionPreference();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rolled = !reduced && (hovered || focused);
  const magnetic = canHover && !reduced;

  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const x = useSpring(pullX, follow.snappy);
  const y = useSpring(pullY, follow.snappy);
  const press = useMotionValue(1);

  const pressIn = () => {
    if (!reduced) animate(press, scale.press, { duration: dur.instant, ease: ease.out });
  };
  const pressOut = () => {
    animate(press, 1, { duration: dur.fast, ease: ease.out });
  };

  const handlers: HTMLAttributes<HTMLElement> = {
    onPointerEnter: (event) => {
      onPointerEnter?.(event);
      if (canHover && event.pointerType !== "touch") setHovered(true);
    },
    onPointerLeave: (event) => {
      onPointerLeave?.(event);
      setHovered(false);
      pullX.set(0);
      pullY.set(0);
      pressOut();
    },
    onPointerMove: (event) => {
      onPointerMove?.(event);
      if (!magnetic || event.pointerType === "touch") return;
      const r = event.currentTarget.getBoundingClientRect();
      pullX.set(clampMagnet(event.clientX - (r.left + r.width / 2)));
      pullY.set(clampMagnet(event.clientY - (r.top + r.height / 2)));
    },
    onPointerDown: (event) => {
      onPointerDown?.(event);
      if (event.button === 0 && event.isPrimary) pressIn();
    },
    onPointerUp: (event) => {
      onPointerUp?.(event);
      pressOut();
    },
    onPointerCancel: (event) => {
      onPointerCancel?.(event);
      pressOut();
    },
    onFocus: (event) => {
      onFocus?.(event);
      setFocused(isFocusVisible(event.currentTarget));
    },
    onBlur: (event) => {
      onBlur?.(event);
      setFocused(false);
      pressOut();
    },
    onKeyDown: (event) => {
      onKeyDown?.(event);
      if (!event.repeat && PRESS_KEYS.has(event.key)) pressIn();
    },
    onKeyUp: (event) => {
      onKeyUp?.(event);
      if (PRESS_KEYS.has(event.key)) pressOut();
    },
  };

  const words = typeof children === "string" ? children.trim().split(/\s+/) : [children];
  // Cap the whole stagger so the last word starts within dur.slow, however long the label.
  const step = Math.min(stagger.tight, dur.slow / Math.max(1, words.length));
  const roll = (i: number) => ({
    y: rolled ? "-100%" : "0%",
    transition: { duration: rolled ? dur.base : exitDur(dur.base), ease: ease.out, delay: i * step },
  });

  // Both lines move up by one line height: the label leaves the clip, its copy fills it.
  const line = () =>
    words.map((word, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        <motion.span className="inline-block" initial={false} animate={roll(i)}>
          {word}
        </motion.span>
      </Fragment>
    ));

  const content = (
    <motion.span
      data-discover-pill=""
      style={reduced ? undefined : { x, y, scale: press }}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[0.9375rem] leading-6 font-medium tracking-[-0.01em]",
        "transition-colors duration-(--su-dur-fast) ease-su-standard",
        "group-focus-visible:ring-2 group-focus-visible:ring-su-accent group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-su-bg",
        "group-disabled:opacity-40",
        variant === "solid"
          ? "bg-su-fg text-su-bg shadow-su-sm hover:bg-su-fg/85"
          : "text-su-accent hover:bg-su-accent/10",
      )}
    >
      {reduced ? (
        <span className="whitespace-nowrap">{children}</span>
      ) : (
        <span className="relative inline-flex overflow-hidden whitespace-nowrap">
          <span>{line()}</span>
          <span aria-hidden data-roll-copy="" className="absolute start-0 top-full">
            {line()}
          </span>
        </span>
      )}
      <span aria-hidden className="inline-flex rtl:-scale-x-100">
        <motion.svg
          viewBox="0 0 16 16"
          className="size-4"
          initial={false}
          animate={{ x: rolled ? ARROW_NUDGE : 0 }}
          transition={{ duration: rolled ? dur.base : exitDur(dur.base), ease: ease.out }}
        >
          <path
            d="M3 8h9.5M8.75 4.25 12.5 8l-3.75 3.75"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </span>
    </motion.span>
  );

  const rootClass = cn(
    "group inline-flex cursor-pointer touch-manipulation rounded-full outline-none select-none",
    "[-webkit-tap-highlight-color:transparent] disabled:cursor-not-allowed",
    className,
  );
  const state = rolled ? "rolled" : "rest";

  if (props.href !== undefined) {
    return (
      <a
        {...(elementProps as ComponentPropsWithoutRef<"a">)}
        {...handlers}
        href={props.href}
        data-state={state}
        className={rootClass}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      {...(elementProps as ComponentPropsWithoutRef<"button">)}
      {...handlers}
      data-state={state}
      className={rootClass}
    >
      {content}
    </button>
  );
}
