"use client";

import { useEffect, useRef, useState } from "react";
import { StatusButton, type ButtonStatus } from "@/components/status-button";

/** Simulated request and how long the result stays before resetting. */
const REQUEST_MS = 1400;
const RESULT_MS = 1800;

export function StatusButtonDemo() {
  const [status, setStatus] = useState<ButtonStatus>("idle");
  const attempts = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const save = () => {
    setStatus("loading");
    // Every third attempt fails, so the error state can be seen.
    const fail = ++attempts.current % 3 === 0;
    timers.current.push(
      window.setTimeout(() => setStatus(fail ? "error" : "success"), REQUEST_MS),
      window.setTimeout(() => setStatus("idle"), REQUEST_MS + RESULT_MS),
    );
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <StatusButton
        status={status}
        onClick={save}
        labels={{ idle: "Save changes", loading: "Saving", success: "Saved", error: "Couldn't save" }}
      />
      <p className="text-xs text-su-muted">Every third save fails on purpose.</p>
    </div>
  );
}
