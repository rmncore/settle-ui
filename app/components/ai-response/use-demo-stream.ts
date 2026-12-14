"use client";

import { useEffect, useState } from "react";
import type { AiResponseStatus } from "@/components/ai-response";

/** Demo-only: plays `answer` back a few words at a time, like a model streaming tokens. */
export function useDemoStream(answer: string, { run = 0, thinkMs = 1200, wordMs = 45 } = {}) {
  const [state, setState] = useState<{ text: string; status: AiResponseStatus }>({ text: "", status: "thinking" });

  useEffect(() => {
    const words = answer.split(/(\s+)/);
    let i = 0;
    let tick: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      tick = setInterval(() => {
        // Two to four tokens per tick reads like a real stream, not a typewriter.
        i = Math.min(words.length, i + 2 + Math.floor(Math.random() * 3));
        const done = i >= words.length;
        setState({ text: words.slice(0, i).join(""), status: done ? "done" : "streaming" });
        if (done) clearInterval(tick);
      }, wordMs * 2);
    }, thinkMs);
    return () => {
      clearTimeout(start);
      clearInterval(tick);
      setState({ text: "", status: "thinking" });
    };
  }, [answer, run, thinkMs, wordMs]);

  return state;
}
