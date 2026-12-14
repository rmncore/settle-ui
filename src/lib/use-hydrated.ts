"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * `false` on the server and during hydration, `true` after. Use it to keep the
 * first render in its final, no-JS state and only then switch on effects that
 * would otherwise start from a hidden or partial state.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
