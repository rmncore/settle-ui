"use client";

import { useState } from "react";
import { ModelPicker, type ModelOption } from "@/components/model-picker";

export const DEMO_MODELS: ModelOption[] = [
  { value: "atlas", label: "Atlas 3", description: "Long documents and careful reasoning" },
  { value: "swift", label: "Swift 3", description: "Fast answers for everyday questions", tag: "New" },
  { value: "draft", label: "Draft Mini", description: "Quick rewrites at the lowest cost" },
  { value: "deep", label: "Deep Research", description: "Multi-step research · Pro plan", disabled: true },
];

export function ModelPickerDemo({ compact = false }: { compact?: boolean }) {
  const [model, setModel] = useState("atlas");
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex min-h-14 items-center gap-2 rounded-full border border-su-border bg-su-surface ps-2 pe-4 shadow-su-sm">
        <ModelPicker options={DEMO_MODELS} value={model} onValueChange={setModel} />
        <span className="text-sm text-su-muted">·</span>
        <span className="text-sm text-su-muted">Ready</span>
      </div>
      {!compact && <p className="text-sm text-su-muted">Try ↓, type “s”, then Enter.</p>}
    </div>
  );
}
