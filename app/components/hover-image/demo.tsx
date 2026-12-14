"use client";

import { DemoImage } from "../demo-image";

import { HoverImage } from "@/components/hover-image";

const PROJECTS = [
  {
    id: "harbour-house",
    title: "Harbour House",
    discipline: "Residential",
    year: 2024,
    media: <DemoImage name="house" />,
  },
  {
    id: "salt-atlas",
    title: "Salt Atlas",
    discipline: "Book design",
    year: 2023,
    media: <DemoImage name="books" />,
  },
  {
    id: "north-field",
    title: "North Field Pavilion",
    discipline: "Architecture",
    year: 2023,
    media: <DemoImage name="facade" />,
  },
  {
    id: "kiln",
    title: "Kiln & Co.",
    discipline: "Ceramics",
    year: 2022,
    media: <DemoImage name="blossom" />,
  },
  {
    id: "low-tide",
    title: "Low Tide",
    discipline: "Exhibition",
    year: 2021,
    media: <DemoImage name="beach" />,
  },
];

export function HoverImageDemo({ compact = false }: { compact?: boolean }) {
  const items = compact ? PROJECTS.slice(0, 4) : PROJECTS;
  return (
    <HoverImage
      aria-label="Selected work"
      className={compact ? "w-full max-w-2xl" : "w-full max-w-4xl"}
      frameSize={compact ? { width: 200, height: 250 } : { width: 260, height: 325 }}
      items={items}
      getKey={(p) => p.id}
      getHref={(p) => `#${p.id}`}
      renderMedia={(p) => p.media}
      renderRow={(p) => (
        <>
          <span
            className={
              compact
                ? "text-[clamp(1.5rem,3.5vw,2.25rem)] font-semibold leading-[1.1] tracking-[-0.025em]"
                : "text-[clamp(1.875rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em]"
            }
          >
            {p.title}
          </span>
          <span className="shrink-0 text-sm text-su-muted tabular-nums">
            {p.discipline} · {p.year}
          </span>
        </>
      )}
    />
  );
}
