"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur } from "@/lib/motion/tokens";

type Theme = "light" | "dark";
import { KEY } from "./theme-init";

const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Private mode: the choice just won't persist.
  }
  listeners.forEach((fn) => fn());
}

/** Light/dark switch. The icon crossfades with a small turn; colours swap instantly. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);
  const { reduced } = useMotionPreference();
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} theme`}
      onClick={() => setTheme(next)}
      className="relative grid size-11 cursor-pointer place-items-center rounded-full text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-border hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.svg
          key={theme}
          viewBox="0 0 20 20"
          className="size-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          aria-hidden
          initial={{ opacity: 0, rotate: reduced ? 0 : -30 }}
          animate={{ opacity: 1, rotate: 0, transition: { duration: dur.base, ease: ease.out } }}
          exit={{ opacity: 0, rotate: reduced ? 0 : 30, transition: { duration: exitDur(dur.base), ease: ease.out } }}
        >
          {theme === "dark" ? (
            <path d="M15.5 12.2A6 6 0 0 1 7.8 4.5a6 6 0 1 0 7.7 7.7Z" />
          ) : (
            <>
              <circle cx="10" cy="10" r="3.2" />
              <path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7l1.3 1.3M14 14l1.3 1.3M4.7 15.3 6 14M14 6l1.3-1.3" />
            </>
          )}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
}
