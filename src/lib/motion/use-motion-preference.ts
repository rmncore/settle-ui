"use client";

import { useSyncExternalStore } from "react";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export interface MotionPreference {
  /** The user asked the OS for reduced motion. `false` during SSR. */
  reduced: boolean;
  /** The device has a fine pointer that can hover. `false` during SSR and on touch. */
  canHover: boolean;
}

/**
 * Shared motion preferences. Every component reads this instead of querying
 * media itself, so reduced motion and hover capability behave identically
 * everywhere and update live when the OS setting changes. SSR-safe: the
 * server render assumes full motion and no hover.
 */
export function useMotionPreference(): MotionPreference {
  return {
    reduced: useMediaQuery(REDUCED_MOTION_QUERY),
    canHover: useMediaQuery(HOVER_QUERY),
  };
}
