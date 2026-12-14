"use client";

import type { ComponentPropsWithoutRef } from "react";
import { Spinner } from "@/components/button";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { stagger } from "@/lib/motion/tokens";

export interface LoaderProps extends Omit<ComponentPropsWithoutRef<"span">, "role"> {
  /** `spinner` (default) for buttons and small spaces, `dots` for inline text, `bar` for the top of a panel. */
  variant?: "spinner" | "dots" | "bar";
  /** Announced to screen readers. Default "Loading". */
  label?: string;
}

/**
 * Three quiet loading indicators, all constant, linear and transform-only.
 * Under reduced motion they hold still (the label still announces).
 */
export function Loader({ variant = "spinner", label = "Loading", className, ...rest }: LoaderProps) {
  const { reduced } = useMotionPreference();
  return (
    <span role="status" data-loader={variant} className={cn("inline-flex items-center text-su-muted", variant === "bar" && "flex w-full", className)} {...rest}>
      <span className="sr-only">{label}</span>
      {variant === "spinner" && <Spinner spinning={!reduced} className="size-5" />}
      {variant === "dots" && (
        <span aria-hidden className="inline-flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn("size-1.5 rounded-full bg-current", reduced ? "opacity-60" : "animate-[su-dot_var(--su-dur-dots)_var(--su-ease-in-out)_infinite]")}
              style={reduced ? undefined : { animationDelay: `${i * stagger.loose * 2}s` }}
            />
          ))}
        </span>
      )}
      {variant === "bar" && (
        <span aria-hidden className="relative h-0.5 w-full overflow-hidden rounded-full bg-su-border">
          <span
            className={cn("absolute inset-y-0 left-0 w-2/5 rounded-full bg-su-fg", reduced ? "w-full opacity-30" : "animate-[su-bar_var(--su-dur-bar)_var(--su-ease-in-out)_infinite]")}
          />
        </span>
      )}
    </span>
  );
}
