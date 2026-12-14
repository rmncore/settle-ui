"use client";

import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** Focusable descendants of `root`, in tab order (positive tabindex is not supported). */
export function getFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.closest("[inert]") && el.getAttribute("aria-hidden") !== "true",
  );
}

/**
 * Everything a modal layer needs while open (CLAUDE.md §6):
 * - every other child of `<body>` is `inert`, so the page can't be tabbed or read;
 * - page scrolling is locked;
 * - focus moves into the layer (the element marked `data-autofocus`, the first
 *   focusable element, or the layer itself) and Tab wraps inside it;
 * - `Escape` calls `onEscape`;
 * - on close, focus returns to whatever was focused when it opened.
 *
 * `layerRef` must point at the element that is portalled into `<body>` (or a
 * child of it) for the whole time `open` is true.
 */
export function useModalLayer(
  open: boolean,
  layerRef: RefObject<HTMLElement | null>,
  { onEscape, returnFocus = true }: { onEscape?: () => void; returnFocus?: boolean } = {},
) {
  const onEscapeRef = useRef(onEscape);
  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!open) return;
    const layer = layerRef.current;
    if (!layer) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    // Inert every body child that doesn't contain the layer.
    const inerted = Array.from(document.body.children).filter(
      (el) => !el.contains(layer) && !el.hasAttribute("inert"),
    );
    inerted.forEach((el) => el.setAttribute("inert", ""));
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";

    const initial =
      layer.querySelector<HTMLElement>("[data-autofocus]") ?? getFocusable(layer)[0] ?? layer;
    initial.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (event.defaultPrevented) return;
        event.preventDefault();
        onEscapeRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;
      const items = getFocusable(layer);
      if (items.length === 0) {
        event.preventDefault();
        layer.focus();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === layer)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      inerted.forEach((el) => el.removeAttribute("inert"));
      html.style.overflow = overflow;
      if (returnFocus) previouslyFocused?.focus({ preventScroll: true });
    };
  }, [open, layerRef, returnFocus]);
}
