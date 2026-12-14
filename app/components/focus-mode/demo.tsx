"use client";

import { FocusGroup, FocusItem } from "@/components/focus-mode";

const FEATURES = [
  { title: "All-day battery", text: "Up to 22 hours of video playback." },
  { title: "Liquid display", text: "1600 nits peak for HDR content." },
  { title: "Studio mics", text: "Three mics with directional beamforming." },
  { title: "Silent design", text: "No fan. No noise. Ever." },
];

export function FocusModeDemo() {
  return (
    <FocusGroup className="grid w-full max-w-lg grid-cols-2 gap-3">
      {FEATURES.map((f) => (
        <FocusItem key={f.title}>
          <a href={`#${f.title}`} className="block h-full rounded-su-lg border border-su-border bg-su-surface p-5 outline-none focus-visible:ring-2 focus-visible:ring-su-accent">
            <span className="block font-medium">{f.title}</span>
            <span className="mt-1 block text-sm text-su-muted">{f.text}</span>
          </a>
        </FocusItem>
      ))}
    </FocusGroup>
  );
}
