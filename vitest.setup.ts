import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
});

// jsdom has no matchMedia. Default to "no reduced motion, fine pointer";
// tests override with `mockMatchMedia`, which also fires "change" on live
// subscribers so mounted components react like they would in a browser.
const mediaListeners = new Set<() => void>();

function createMatchMedia(matches: (query: string) => boolean) {
  return (query: string): MediaQueryList => ({
    matches: matches(query),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: (_: string, fn: EventListenerOrEventListenerObject) => {
      if (typeof fn === "function") mediaListeners.add(fn as () => void);
    },
    removeEventListener: (_: string, fn: EventListenerOrEventListenerObject) => {
      if (typeof fn === "function") mediaListeners.delete(fn as () => void);
    },
    dispatchEvent: vi.fn(() => false),
  });
}

window.matchMedia = createMatchMedia((q) => q.includes("hover: hover"));

/** Override media queries; notifies mounted subscribers. Wrap in `act` when components are mounted. */
export function mockMatchMedia(matches: (query: string) => boolean) {
  window.matchMedia = createMatchMedia(matches);
  for (const fn of Array.from(mediaListeners)) fn();
}

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;

// jsdom has no IntersectionObserver. Report every target as intersecting.
class IntersectionObserverStub {
  constructor(private callback: IntersectionObserverCallback) {}
  observe(target: Element) {
    // Browsers deliver entries asynchronously; callers rely on that.
    queueMicrotask(() =>
      this.callback(
        [{ isIntersecting: true, intersectionRatio: 1, target } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      ),
    );
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver ??=
  IntersectionObserverStub as unknown as typeof IntersectionObserver;
