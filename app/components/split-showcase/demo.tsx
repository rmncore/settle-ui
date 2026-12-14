"use client";

import { DemoImage } from "../demo-image";

import { useRef, type ReactNode } from "react";
import { SplitShowcase } from "@/components/split-showcase";
import { cn } from "@/lib/cn";

/** A quiet device-like card that every illustration sits in. */
function Frame({ children, compact }: { children: ReactNode; compact: boolean }) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-su-xl border border-su-border bg-su-surface shadow-su-md",
        compact ? "max-w-[15rem]" : "max-w-sm",
      )}
    >
      {children}
    </div>
  );
}

function ContourMap({ compact }: { compact: boolean }) {
  return (
    <Frame compact={compact}>
      <svg viewBox="0 0 320 360" className="block w-full text-su-muted" aria-hidden>
        <g fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1}>
          <path d="M60 300 C40 230 70 150 130 120 C190 90 270 110 285 180 C300 250 250 320 170 330 C120 336 75 330 60 300Z" />
          <path d="M90 285 C75 230 100 170 145 148 C190 126 250 142 258 192 C266 242 230 296 172 304 C135 309 100 305 90 285Z" />
          <path d="M118 268 C108 230 128 188 160 174 C192 160 232 172 236 205 C240 238 214 274 176 280 C150 284 125 283 118 268Z" />
          <path d="M146 250 C140 226 152 204 172 197 C192 190 214 198 214 218 C214 238 198 256 178 259 C162 261 150 260 146 250Z" />
          <path d="M168 232 C166 222 172 213 181 211 C190 209 197 214 196 222 C195 230 188 236 180 237 C174 238 169 237 168 232Z" />
        </g>
        <path
          d="M40 340 C80 320 95 290 120 280 C150 268 150 240 170 232 C186 226 186 214 181 211"
          fill="none"
          stroke="var(--su-accent)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="1 7"
        />
        <circle cx="181" cy="211" r="6" fill="var(--su-accent)" />
        <text x="194" y="206" fontSize="12" fontWeight={600} fill="var(--su-fg)">
          Hollin Peak
        </text>
        <text x="194" y="222" fontSize="11" fill="currentColor">
          2,318 m
        </text>
      </svg>
      <div className="flex items-center justify-between border-t border-su-border px-5 py-3 text-sm">
        <span className="font-medium">Ridgeback Loop</span>
        <span className="tabular-nums text-su-muted">Saved · 48 MB</span>
      </div>
    </Frame>
  );
}

function PinnedNote({ compact }: { compact: boolean }) {
  return (
    <Frame compact={compact}>
      <div className="relative">
        <div className="aspect-[16/11]">
          <DemoImage name="ridge" alt="A mountain valley framed by pine trees" />
        </div>
      </div>
      <div className="border-t border-su-border px-5 py-4">
        <p className="text-xs font-medium text-su-muted">Km 6.4 · Pinned by Ana, 3 days ago</p>
        <p className="mt-1.5 text-sm leading-snug">
          The trail opens up just beyond the pines. Best view of the valley so far.
        </p>
      </div>
    </Frame>
  );
}

function ElevationProfile({ compact }: { compact: boolean }) {
  const line = "M0 170 L30 160 L60 150 L90 120 L120 112 L150 80 L170 64 L190 70 L220 96 L250 104 L280 130 L320 150";
  return (
    <Frame compact={compact}>
      <div className="px-5 pt-5">
        <p className="text-xs font-medium text-su-muted">Next 4.2 km</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">+640 m</p>
      </div>
      <svg viewBox="0 0 320 200" className="mt-2 block w-full" aria-hidden>
        <path d={`${line} L320 200 L0 200 Z`} fill="var(--su-accent)" fillOpacity={0.1} />
        <path d={line} fill="none" stroke="var(--su-accent)" strokeWidth={2.5} strokeLinejoin="round" />
        <line x1="90" y1="0" x2="90" y2="200" stroke="var(--su-fg)" strokeOpacity={0.25} strokeDasharray="3 4" />
        <circle cx="90" cy="120" r="5" fill="var(--su-fg)" />
      </svg>
      <div className="grid grid-cols-2 border-t border-su-border text-sm">
        <div className="px-5 py-3">
          <p className="text-xs text-su-muted">Steepest</p>
          <p className="font-medium tabular-nums">18% at km 7.1</p>
        </div>
        <div className="border-s border-su-border px-5 py-3">
          <p className="text-xs text-su-muted">Summit</p>
          <p className="font-medium tabular-nums">2,318 m</p>
        </div>
      </div>
    </Frame>
  );
}

function ReturnTime({ compact }: { compact: boolean }) {
  return (
    <Frame compact={compact}>
      <div className="px-5 py-6">
        <p className="text-xs font-medium text-su-muted">Expected back at trailhead</p>
        <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">17:40</p>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-su-border">
          <div className="h-full w-[62%] rounded-full bg-su-accent" />
        </div>
        <div className="mt-2 flex justify-between text-xs tabular-nums text-su-muted">
          <span>11.8 of 19 km</span>
          <span>Your pace: 3.4 km/h</span>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-su-border px-5 py-3 text-sm">
        <span className="grid size-7 place-items-center rounded-full bg-su-border text-xs font-semibold">M</span>
        <span className="text-su-muted">Marta is told if you&rsquo;re 45 min late</span>
      </div>
    </Frame>
  );
}

const FEATURES = [
  {
    title: "Maps that work without signal.",
    body: "Download a region before you leave. Contours, trails and water sources stay on your phone, down to the last switchback.",
    Media: ContourMap,
    alt: "Offline contour map of the Ridgeback Loop up to Hollin Peak",
  },
  {
    title: "Notes pinned where they happened.",
    body: "Mark a washed-out bridge or a good place to camp. The note stays at that point on the trail for everyone you share the route with.",
    Media: PinnedNote,
    alt: undefined,
  },
  {
    title: "Every climb, before you reach it.",
    body: "The profile ahead updates as you walk, so you know whether the next hour is a stroll or a grind.",
    Media: ElevationProfile,
    alt: undefined,
  },
  {
    title: "Back when you said you would be.",
    body: "Your return time comes from your actual pace, not the guidebook's, and someone at home hears about it if you run late.",
    Media: ReturnTime,
    alt: undefined,
  },
];

export function SplitShowcaseDemo({ compact = false }: { compact?: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);

  if (compact) {
    return (
      <div
        ref={scroller}
        role="region"
        aria-label="Field Notes features, scrollable"
        tabIndex={0}
        className="h-[22rem] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-su-lg outline-none focus-visible:ring-2 focus-visible:ring-su-accent [--su-split-viewport:22rem]"
      >
        <SplitShowcase.Root aria-label="Field Notes features" scrollContainer={scroller} className="px-6 pb-[11rem]">
          {FEATURES.slice(0, 2).map(({ title, body, Media, alt }) => (
            <SplitShowcase.Item key={title} title={title} body={body} alt={alt} media={<Media compact />} />
          ))}
        </SplitShowcase.Root>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl pb-[30svh]">
      <SplitShowcase.Root aria-label="Field Notes features" headingLevel={2}>
        {FEATURES.map(({ title, body, Media, alt }) => (
          <SplitShowcase.Item key={title} title={title} body={body} alt={alt} media={<Media compact={false} />} />
        ))}
      </SplitShowcase.Root>
    </div>
  );
}
