"use client";

import type { ComponentPropsWithoutRef, CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { opacity } from "@/lib/motion/tokens";

export interface FocusGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** Opacity of the items you're not pointing at. Default `opacity.subdued`. */
  dim?: number;
}

/**
 * Pointing at (or tabbing to) one item quietly dims its siblings, so the eye
 * lands where the hand is. Pure CSS (`:has()`), no JavaScript per move;
 * hover only applies to fine pointers. Mark items with `FocusItem`.
 */
export function FocusGroup({ dim = opacity.subdued, className, style, ...rest }: FocusGroupProps) {
  return (
    <div
      data-focus-group=""
      style={{ "--su-focus-dim": dim, ...style } as CSSProperties}
      className={cn(
        // Siblings of the hovered or keyboard-focused item fade.
        "pointer-fine:[&:has(>[data-focus-item]:hover)>[data-focus-item]:not(:hover)]:opacity-(--su-focus-dim)",
        "[&:has(>[data-focus-item]:focus-visible,>[data-focus-item]:has(:focus-visible))>[data-focus-item]:not(:focus-visible):not(:has(:focus-visible))]:opacity-(--su-focus-dim)",
        className,
      )}
      {...rest}
    />
  );
}

/** One item in a `FocusGroup`. */
export function FocusItem({ className, ...rest }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-focus-item=""
      className={cn("transition-opacity duration-(--su-dur-fast) ease-su-standard", className)}
      {...rest}
    />
  );
}
