"use client";

import { HoldToConfirm } from "@/components/hold-to-confirm";

export function HoldToConfirmDemo() {
  return (
    <article className="w-full max-w-md rounded-su-xl border border-su-border bg-su-surface p-8 shadow-su-md">
      <h3 className="text-lg font-semibold tracking-tight">Delete “Northwind redesign”?</h3>
      <p className="mt-2 text-sm leading-relaxed text-su-muted">
        This removes 128 files and turns off 14 shared links. People with access will lose it
        immediately. This can’t be undone.
      </p>
      <div className="mt-8 flex justify-end">
        <HoldToConfirm onConfirm={() => {}} confirmedLabel="Project deleted">
          Hold to delete
        </HoldToConfirm>
      </div>
    </article>
  );
}
