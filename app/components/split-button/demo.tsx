"use client";

import { useState } from "react";
import { SplitButton } from "@/components/split-button";

export function SplitButtonDemo() {
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="flex min-h-56 flex-col items-center gap-4 self-start pt-6">
      <SplitButton
        onClick={() => setLast("Published")}
        actions={[
          { label: "Save as draft", hint: "⌘S", onSelect: () => setLast("Saved as draft") },
          { label: "Schedule…", hint: "⌘⇧S", onSelect: () => setLast("Scheduled for Monday 9:00") },
          { label: "Share preview link", onSelect: () => setLast("Preview link copied") },
        ]}
      >
        Publish
      </SplitButton>
      <p className="text-sm text-su-muted" aria-live="polite">
        {last}
      </p>
    </div>
  );
}
