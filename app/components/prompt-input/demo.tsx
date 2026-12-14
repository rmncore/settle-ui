"use client";

import { useEffect, useRef, useState } from "react";
import { ModelPicker } from "@/components/model-picker";
import { PromptInput, type PromptAttachment } from "@/components/prompt-input";
import { DEMO_MODELS } from "../model-picker/demo";

const FILES: PromptAttachment[] = [
  { id: "lease", name: "Lease agreement 2026.pdf", detail: "1.2 MB" },
  { id: "inventory", name: "Move-in inventory.pdf", detail: "640 KB" },
];

export function PromptInputDemo({ compact = false }: { compact?: boolean }) {
  const [attachments, setAttachments] = useState(FILES);
  const [model, setModel] = useState("atlas");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="flex w-[min(38rem,calc(100vw-3rem))] flex-col gap-4">
      <PromptInput
        placeholder="Ask about your lease"
        busy={busy}
        onStop={() => {
          clearTimeout(timer.current);
          setBusy(false);
        }}
        onSubmit={(text) => {
          setSent(text);
          setBusy(true);
          timer.current = setTimeout(() => setBusy(false), 2400);
        }}
        attachments={attachments}
        onRemoveAttachment={(id) => setAttachments((a) => a.filter((f) => f.id !== id))}
        toolbar={
          <>
            <button
              type="button"
              aria-label="Attach a file"
              disabled={attachments.length === FILES.length}
              onClick={() => setAttachments(FILES)}
              className="grid size-11 cursor-pointer place-items-center rounded-full text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-border hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent disabled:cursor-default disabled:opacity-40"
            >
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <ModelPicker options={DEMO_MODELS} value={model} onValueChange={setModel} side="top" />
          </>
        }
      />
      {!compact && (
        <p role="status" className="min-h-5 px-2 text-sm text-su-muted">
          {sent ? (busy ? `Answering “${sent}”…` : `Sent “${sent}”`) : "Enter sends · Shift+Enter adds a line"}
        </p>
      )}
    </div>
  );
}
