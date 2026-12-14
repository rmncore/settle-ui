"use client";

import { useState } from "react";
import { Alert } from "@/components/alert";

export function AlertDemo() {
  const [key, setKey] = useState(0);
  const [gone, setGone] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {!gone && (
        <Alert
          key={key}
          title="A software update is ready"
          action={<a href="#" className="text-sm font-medium underline underline-offset-4">Install tonight</a>}
          onDismiss={() => setGone(true)}
        >
          Version 26.2 improves battery life and fixes an issue with Bluetooth audio.
        </Alert>
      )}
      <Alert tone="success" title="Backup complete">
        2,418 photos saved to iCloud at 9:41.
      </Alert>
      <Alert tone="warning" title="Storage almost full">
        Only 1.2 GB left on this Mac.
      </Alert>
      {gone && (
        <button
          type="button"
          onClick={() => {
            setGone(false);
            setKey((k) => k + 1);
          }}
          className="min-h-11 cursor-pointer self-start rounded-full px-4 text-sm text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          Show the update alert again
        </button>
      )}
    </div>
  );
}
