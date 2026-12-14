"use client";

import { Loader } from "@/components/loader";

export function LoaderDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-10">
      <Loader variant="spinner" label="Loading library" />
      <p className="flex items-center gap-2 text-sm text-su-muted">
        Syncing photos <Loader variant="dots" label="Syncing" />
      </p>
      <div className="w-full">
        <Loader variant="bar" label="Loading page" />
      </div>
    </div>
  );
}
