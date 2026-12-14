"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useMemo, useRef, type HTMLAttributes, type Ref } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { opacity } from "@/lib/motion/tokens";
import { useHydrated } from "@/lib/use-hydrated";

type ScrollOffset = NonNullable<NonNullable<Parameters<typeof useScroll>[0]>["offset"]>;
type RevealTag = "p" | "h2" | "h3" | "blockquote";

export interface ReadingRevealProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The text to reveal. A plain string so it can be split into words. */
  children: string;
  /** Element to render. */
  as?: RevealTag;
  /** `useScroll` offset for the reveal range. */
  offset?: ScrollOffset;
}

/** Fraction of a word's slice by which neighbouring words overlap, for a soft edge. */
const OVERLAP = 2.5;

const DEFAULT_OFFSET: ScrollOffset = ["start 0.85", "end 0.45"];

/** Split text into words, keeping the whitespace that follows each. */
export function splitWords(text: string) {
  return text.match(/\S+\s*/g) ?? [];
}

/** Lights a paragraph word by word as it scrolls through the viewport. */
export function ReadingReveal({
  children,
  as = "p",
  offset = DEFAULT_OFFSET,
  className,
  ...rest
}: ReadingRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const { reduced } = useMotionPreference();
  const hydrated = useHydrated();
  const { scrollYProgress } = useScroll({ target: ref, offset });
  const words = useMemo(() => splitWords(children), [children]);
  const linked = hydrated && !reduced;
  const Tag = as;

  return (
    <Tag ref={ref as Ref<never>}className={cn("relative", className)} {...rest}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <Word key={i} index={i} count={words.length} progress={scrollYProgress} linked={linked}>
            {word}
          </Word>
        ))}
      </span>
    </Tag>
  );
}

function Word({
  index,
  count,
  progress,
  linked,
  children,
}: {
  index: number;
  count: number;
  progress: MotionValue<number>;
  linked: boolean;
  children: string;
}) {
  const slice = 1 / count;
  const start = index * slice;
  const end = Math.min(1, start + slice * OVERLAP);
  const value = useTransform(progress, [start, end], [opacity.dim, 1], { clamp: true });
  return (
    <motion.span data-reveal-word="" style={{ opacity: linked ? value : 1 }} className="whitespace-pre-wrap">
      {children}
    </motion.span>
  );
}
