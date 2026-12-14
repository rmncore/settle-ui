"use client";

import { useEffect, useRef, useState } from "react";
import { FileUpload, type UploadItem } from "@/components/file-upload";

/** Simulated upload speed: a progress step every tick. */
const TICK_MS = 280;

const SEED: UploadItem[] = [
  { id: "seed-1", name: "Brand guidelines.pdf", size: 4_812_000, progress: 1, status: "done" },
  { id: "seed-2", name: "Launch film.mov", size: 48_200_000, progress: 0.2, status: "error", error: "Connection lost" },
];

export function FileUploadDemo({ compact = false }: { compact?: boolean }) {
  const [items, setItems] = useState<UploadItem[]>(compact ? SEED.slice(0, 1) : SEED);
  const count = useRef(0);

  // Advance every uploading item by a random step (the seeded failed row shows the error path).
  useEffect(() => {
    const id = window.setInterval(() => {
      setItems((list) =>
        list.map((it) => {
          if (it.status !== "uploading") return it;
          const progress = Math.min(1, it.progress + 0.08 + Math.random() * 0.12);
          return progress >= 1 ? { ...it, progress: 1, status: "done" } : { ...it, progress };
        }),
      );
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <FileUpload
      items={items}
      hint="PDF, PNG or MOV, up to 50 MB"
      onFilesAdded={(files) =>
        setItems((list) => [
          ...list,
          ...files.map((f) => ({ id: `f-${++count.current}`, name: f.name, size: f.size, progress: 0, status: "uploading" as const })),
        ])
      }
      onRetry={(id) => setItems((list) => list.map((it) => (it.id === id ? { ...it, progress: 0, status: "uploading" } : it)))}
      onRemove={(id) => setItems((list) => list.filter((it) => it.id !== id))}
    />
  );
}
