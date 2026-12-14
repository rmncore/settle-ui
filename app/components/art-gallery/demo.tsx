"use client";

import { DemoImage } from "../demo-image";

import { ArtGallery } from "@/components/art-gallery";

const WORKS = [
  {
    id: "tide-study",
    title: "Tide Study No. 4",
    size: "80 × 100 cm",
    w: 400,
    h: 500,
    image: "ocean",
  },
  {
    id: "orchard",
    title: "Orchard in March",
    size: "56 × 56 cm",
    w: 400,
    h: 400,
    image: "blossom",
  },
  {
    id: "kiln-light",
    title: "Kiln Light",
    size: "60 × 80 cm",
    w: 300,
    h: 400,
    image: "canyon",
  },
  {
    id: "two-harbours",
    title: "Two Harbours",
    size: "125 × 100 cm",
    w: 500,
    h: 400,
    image: "lake",
  },
  {
    id: "fold",
    title: "Fold",
    size: "40 × 60 cm",
    w: 300,
    h: 450,
    image: "fold",
  },
  {
    id: "late-field",
    title: "Late Field, Grey",
    size: "70 × 52 cm",
    w: 480,
    h: 360,
    image: "sunset",
  },
];

export function ArtGalleryDemo({ compact = false }: { compact?: boolean }) {
  const items = compact ? WORKS.slice(0, 3) : WORKS;
  return (
    <ArtGallery
      aria-label="Quiet Geometry, spring exhibition"
      className={compact ? "w-full max-w-2xl grid-cols-3" : "w-full max-w-5xl gap-x-10 gap-y-14"}
      items={items}
      getKey={(w) => w.id}
      getLabel={(w) => w.title}
      getAspectRatio={(w) => w.w / w.h}
      renderArtwork={(w) => <DemoImage name={w.image} />}
      renderCaption={(w, view) =>
        view === "grid" ? (
          <div aria-hidden className="text-sm leading-snug">
            <p className="truncate font-medium">{w.title}</p>
            <p className="truncate text-su-muted">{w.size}</p>
          </div>
        ) : (
          <div className="text-sm leading-snug">
            <h2 className="text-base font-semibold tracking-tight">{w.title}</h2>
            <p className="mt-0.5 text-su-muted">
              {w.size} · {w.image === "fold" ? "Digital collage" : "AI-generated image"}
            </p>
          </div>
        )
      }
    />
  );
}
