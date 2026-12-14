"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Mount a demo once as it approaches the viewport, then keep its interactive state.
export function DeferredPreview({ children }: { children: ReactNode }) {
  const marker = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "600px 0px" });
    if (marker.current) observer.observe(marker.current);
    return () => observer.disconnect();
  }, []);
  return visible ? children : <span ref={marker} className="size-1" />;
}
