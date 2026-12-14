"use client";

import { motion } from "motion/react";
import { useState, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, spring } from "@/lib/motion/tokens";

export interface Person {
  name: string;
  /** Photo URL. Without one, initials are shown. */
  src?: string;
}

export interface AvatarStackProps extends Omit<ComponentPropsWithoutRef<"ul">, "children"> {
  people: Person[];
  /** Avatars shown before "+N". Default 4. */
  max?: number;
  /** Diameter in px. Default 36. */
  size?: number;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

/**
 * Overlapping avatars that fan out a little when you point at the stack,
 * so each face can be seen; the one under the pointer lifts. Overflow
 * collapses into "+N".
 */
export function AvatarStack({ people, max = 4, size = 36, className, ...rest }: AvatarStackProps) {
  const { reduced, canHover } = useMotionPreference();
  const [spread, setSpread] = useState(false);
  const [lifted, setLifted] = useState<number | null>(null);
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  const overlap = size * 0.3;
  const t = reduced ? { duration: 0 } : spring.snappy;
  const fan = spread && !reduced;

  const chip = "relative grid place-items-center overflow-hidden rounded-full bg-su-border text-xs font-medium text-su-fg ring-2 ring-su-bg";

  return (
    <ul
      aria-label={`${people.length} people`}
      className={cn("flex items-center", className)}
      onPointerEnter={(e) => canHover && e.pointerType === "mouse" && setSpread(true)}
      onPointerLeave={() => {
        setSpread(false);
        setLifted(null);
      }}
      onFocus={() => setSpread(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setSpread(false)}
      {...rest}
    >
      {shown.map((p, i) => (
        <motion.li
          key={p.name}
          className="relative"
          style={{ marginInlineStart: i === 0 ? 0 : -overlap, zIndex: lifted === i ? shown.length + 1 : shown.length - i }}
          initial={false}
          animate={{ x: fan ? i * distance.avatarSpread : 0, y: lifted === i && !reduced ? -distance.nudge : 0 }}
          transition={t}
          onPointerEnter={(e) => e.pointerType === "mouse" && setLifted(i)}
        >
          <span tabIndex={0} title={p.name} className={cn(chip, "outline-none focus-visible:ring-su-accent")} style={{ width: size, height: size }}>
            {p.src ? (
              // eslint-disable-next-line @next/next/no-img-element -- consumer-supplied avatar URL of any origin
              <img src={p.src} alt={p.name} className="size-full object-cover" draggable={false} />
            ) : (
              <>
                <span aria-hidden>{initials(p.name)}</span>
                <span className="sr-only">{p.name}</span>
              </>
            )}
          </span>
        </motion.li>
      ))}
      {extra > 0 && (
        <motion.li
          className="relative"
          style={{ marginInlineStart: -overlap }}
          initial={false}
          animate={{ x: fan ? shown.length * distance.avatarSpread : 0 }}
          transition={t}
        >
          <span className={cn(chip, "text-su-muted")} style={{ width: size, height: size }}>
            <span aria-hidden>+{extra}</span>
            <span className="sr-only">and {extra} more</span>
          </span>
        </motion.li>
      )}
    </ul>
  );
}
