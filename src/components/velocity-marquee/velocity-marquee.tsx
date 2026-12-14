"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useVelocity,
  wrap,
} from "motion/react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { follow, speed as speedTokens } from "@/lib/motion/tokens";

export interface VelocityMarqueeProps extends Omit<ComponentPropsWithoutRef<"section">, "children"> {
  /** One set of items; the component repeats it to fill the row. */
  children: ReactNode;
  /** Base speed in px/s. */
  speed?: number;
  /** Drift direction. */
  direction?: "left" | "right";
  /** Let page scroll velocity speed up, slow down or reverse the row. */
  reactToScroll?: boolean;
  /** Pause while the pointer is over the row. */
  pauseOnHover?: boolean;
}

/** Speed multiplier from scroll velocity (px/s); passes smoothly through zero to reverse. */
export function velocityMultiplier(velocity: number) {
  const boost = Math.max(
    -speedTokens.marqueeMaxBoost,
    Math.min(speedTokens.marqueeMaxBoost, velocity * speedTokens.marqueeVelocityGain),
  );
  return 1 + boost;
}

/** A continuous row that drifts at reading speed and leans into page scroll. */
export function VelocityMarquee({
  children,
  speed = speedTokens.marquee,
  direction = "left",
  reactToScroll = true,
  pauseOnHover = false,
  className,
  ...rest
}: VelocityMarqueeProps) {
  const { reduced } = useMotionPreference();
  const rootRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);
  const [paused, setPaused] = useState(false);
  const hovered = useRef(false);
  const copyWidth = useRef(0);
  const inView = useInView(rootRef);

  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, follow.soft);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const copy = copyRef.current;
    if (!root || !copy) return;
    const measure = () => {
      copyWidth.current = copy.offsetWidth;
      const needed = copy.offsetWidth > 0 ? Math.ceil(root.offsetWidth / copy.offsetWidth) + 1 : 1;
      setCopies((c) => (c === Math.max(2, needed) ? c : Math.max(2, needed)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    ro.observe(copy);
    return () => ro.disconnect();
  }, [reduced]);

  useAnimationFrame((_, delta) => {
    const width = copyWidth.current;
    if (reduced || paused || !inView || (pauseOnHover && hovered.current) || width === 0) return;
    const sign = direction === "left" ? -1 : 1;
    const multiplier = reactToScroll ? velocityMultiplier(smoothVelocity.get()) : 1;
    const next = x.get() + sign * speed * multiplier * (delta / 1000);
    x.set(wrap(-width, 0, next));
  });

  if (reduced) {
    return (
      <section className={cn("w-full [--su-marquee-gap:3rem]", className)} {...rest}>
        <div className="flex flex-wrap items-center justify-center gap-x-(--su-marquee-gap) gap-y-4">{children}</div>
      </section>
    );
  }

  return (
    <section
      ref={rootRef}
      className={cn("relative w-full overflow-hidden [--su-marquee-gap:3rem]", className)}
      onPointerEnter={() => {
        hovered.current = true;
      }}
      onPointerLeave={() => {
        hovered.current = false;
      }}
      {...rest}
    >
      <motion.div data-marquee-track="" className="flex w-max" style={{ x }}>
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            ref={i === 0 ? copyRef : undefined}
            aria-hidden={i === 0 ? undefined : true}
            inert={i !== 0}
            data-marquee-copy=""
            className="flex shrink-0 items-center gap-(--su-marquee-gap) pe-(--su-marquee-gap)"
          >
            {children}
          </div>
        ))}
      </motion.div>
      <button
        type="button"
        aria-label={paused ? "Play scrolling content" : "Pause scrolling content"}
        onClick={() => setPaused((p) => !p)}
        className="absolute bottom-2 end-2 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-su-border bg-su-surface px-3 text-xs font-medium text-su-muted shadow-su-sm outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        {paused ? "Play" : "Pause"}
      </button>
    </section>
  );
}
