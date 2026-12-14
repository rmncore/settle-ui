"use client";

import { motion } from "motion/react";
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type FocusEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, opacity, scale } from "@/lib/motion/tokens";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * Opacity of features that aren't on the middle line. `opacity.dim` (0.18) is tuned for unread
 * words about to light up; whole paragraphs must stay legible as context, so they sit higher.
 * Proposed token: `opacity.subdued`.
 */
const SUBDUED_OPACITY = opacity.subdued;

/** A thin band across the middle of the scrollport: whatever crosses it is active. */
const MIDDLE_BAND = "-49% 0px -49% 0px";

type HeadingLevel = 2 | 3 | 4;

interface SplitShowcaseContextValue {
  active: number;
  subduing: boolean;
  reduced: boolean;
  headingLevel: HeadingLevel;
  activate: (index: number) => void;
}

const SplitShowcaseContext = createContext<SplitShowcaseContextValue | null>(null);
const ItemIndexContext = createContext(-1);

function useSplitShowcase() {
  const ctx = useContext(SplitShowcaseContext);
  if (!ctx) throw new Error("SplitShowcase.Item must be used inside SplitShowcase.Root");
  return ctx;
}

export interface SplitShowcaseRootProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** `SplitShowcase.Item` elements, as direct children: the stage reads each item's `media`. */
  children: ReactNode;
  /** Called with the index of the feature that just became active. */
  onActiveChange?: (index: number) => void;
  /** Which side the media stage sits on in the wide layout (logical, so it follows RTL). */
  mediaSide?: "start" | "end";
  /** Heading level for item titles, to fit the surrounding document outline. */
  headingLevel?: HeadingLevel;
  /** The scrolling ancestor, if it isn't the page (e.g. a fixed-height preview box). */
  scrollContainer?: RefObject<HTMLElement | null>;
}

function Root({
  children,
  onActiveChange,
  mediaSide = "end",
  headingLevel = 3,
  scrollContainer,
  className,
  ...rest
}: SplitShowcaseRootProps) {
  const { reduced } = useMotionPreference();
  const hydrated = useHydrated();
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const onActiveChangeRef = useRef(onActiveChange);

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);

  const items = Children.toArray(children).filter(
    (child): child is ReactElement<SplitShowcaseItemProps> => isValidElement(child) && child.type === Item,
  );
  const count = items.length;
  const anyAlt = items.some((item) => Boolean(item.props.alt));

  const activate = useCallback((index: number) => {
    if (index === activeRef.current) return;
    activeRef.current = index;
    setActive(index);
    onActiveChangeRef.current?.(index);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || count === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (Number.isFinite(index)) activate(index);
        }
      },
      { root: scrollContainer?.current ?? null, rootMargin: MIDDLE_BAND },
    );
    root.querySelectorAll("[data-split-item]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [count, scrollContainer, activate]);

  const current = Math.min(active, Math.max(0, count - 1));

  return (
    <SplitShowcaseContext.Provider
      value={{ active: current, subduing: hydrated, reduced, headingLevel, activate }}
    >
      <div ref={rootRef} className={cn("@container", className)} {...rest}>
        <div className="grid gap-x-16 @2xl:grid-cols-2">
          <ol className="flex flex-col gap-16 @2xl:gap-0">
            {items.map((item, i) => (
              <ItemIndexContext.Provider key={item.key ?? i} value={i}>
                {item}
              </ItemIndexContext.Provider>
            ))}
          </ol>
          <div
            data-split-stage=""
            aria-hidden={anyAlt ? undefined : true}
            className={cn("hidden @2xl:block", mediaSide === "start" && "@2xl:order-first")}
          >
            <div className="sticky top-0 flex h-[var(--su-split-viewport,100svh)] items-center justify-center">
              <div className="grid w-full place-items-center">
                {items.map((item, i) => (
                  <StageLayer
                    key={item.key ?? i}
                    media={item.props.media}
                    alt={item.props.alt}
                    active={i === current}
                    reduced={reduced}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SplitShowcaseContext.Provider>
  );
}

function StageLayer({
  media,
  alt,
  active,
  reduced,
}: {
  media: ReactNode;
  alt: string | undefined;
  active: boolean;
  reduced: boolean;
}) {
  const exit = exitDur(dur.slow);
  const blurOut = `blur(${distance.crossfadeBlur}px)`;

  const animate = reduced
    ? { opacity: active ? 1 : 0, scale: 1, filter: "blur(0px)" }
    : active
      ? { opacity: 1, scale: 1, filter: "blur(0px)" }
      : { opacity: 0, scale: scale.enter, filter: blurOut };

  const transition = reduced
    ? { duration: dur.fast, ease: ease.out, scale: { duration: 0 }, filter: { duration: 0 } }
    : active
      ? // Enter: fade + grow. The blur left over from the last exit clears while still invisible.
        { duration: dur.slow, ease: ease.out, filter: { duration: 0 } }
      : // Exit: fade + blur at full size, then reset scale invisibly for the next entrance.
        { duration: exit, ease: ease.out, scale: { duration: 0, delay: exit } };

  const labelled = Boolean(alt) && active;

  return (
    <motion.div
      data-split-layer=""
      data-state={active ? "active" : "inactive"}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? alt : undefined}
      aria-hidden={labelled ? undefined : true}
      initial={false}
      animate={animate}
      transition={transition}
      className={cn("col-start-1 row-start-1 flex w-full items-center justify-center", !active && "pointer-events-none")}
    >
      {media}
    </motion.div>
  );
}

export interface SplitShowcaseItemProps
  extends Omit<ComponentPropsWithoutRef<"li">, "title" | "children"> {
  /** The feature's heading. */
  title: ReactNode;
  /** A short paragraph explaining the feature. */
  body: ReactNode;
  /** Picture, illustration or video shown on the stage (wide) or inline (narrow). */
  media: ReactNode;
  /** Description of the media when it carries meaning. Without it, media is decorative. */
  alt?: string;
}

function Item({ title, body, media, alt, className, style, onFocus, ...rest }: SplitShowcaseItemProps) {
  const ctx = useSplitShowcase();
  const index = useContext(ItemIndexContext);
  const active = index === ctx.active;
  const subdued = ctx.subduing && !active;
  const Heading = `h${ctx.headingLevel}` as "h2" | "h3" | "h4";

  return (
    <li
      data-split-item=""
      data-index={index}
      data-active={active ? "" : undefined}
      data-subdued={subdued ? "" : undefined}
      onFocus={(event: FocusEvent<HTMLLIElement>) => {
        onFocus?.(event);
        if (index >= 0) ctx.activate(index);
      }}
      style={{ "--su-split-subdued": SUBDUED_OPACITY, ...style } as CSSProperties}
      className={cn(
        "@2xl:flex @2xl:min-h-[calc(var(--su-split-viewport,100svh)*0.7)] @2xl:flex-col @2xl:justify-center",
        "transition-opacity ease-su-standard @2xl:data-subdued:opacity-(--su-split-subdued)",
        ctx.reduced ? "duration-(--su-dur-fast)" : "duration-(--su-dur-base)",
        className,
      )}
      {...rest}
    >
      <div
        data-split-inline-media=""
        role={alt ? "img" : undefined}
        aria-label={alt}
        aria-hidden={alt ? undefined : true}
        className="mb-8 flex justify-center @2xl:hidden"
      >
        {media}
      </div>
      <Heading className="text-[clamp(1.5rem,3vw,2.25rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-balance">
        {title}
      </Heading>
      <div className="mt-4 max-w-md text-lg leading-relaxed text-pretty text-su-muted">{body}</div>
    </li>
  );
}

/**
 * Apple-style sticky feature list: features scroll on one side while a pinned stage swaps to the
 * media of whichever feature crosses the middle of the screen. Stacks on narrow containers.
 */
export const SplitShowcase = { Root, Item };
