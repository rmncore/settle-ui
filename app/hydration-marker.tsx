"use client";

import { useEffect } from "react";

/** Marks `<html data-hydrated>` once React has hydrated, so e2e tests can wait for it. */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "";
  }, []);
  return null;
}
