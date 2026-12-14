"use client";

import { useState } from "react";
import { BranchingMenu } from "@/components/branching-menu";

export function BranchingMenuDemo() {
  const [theme, setTheme] = useState("Automatic");
  const [size, setSize] = useState("Medium");
  return (
    <div className="flex min-h-72 flex-col items-center gap-4 self-start pt-4">
      <BranchingMenu
        trigger="View options"
        items={[
          { label: "Show sidebar", hint: "⌘S", onSelect: () => {} },
          { label: "Appearance", hint: theme, items: ["Automatic", "Light", "Dark"].map((t) => ({ label: t, onSelect: () => setTheme(t) })) },
          { label: "Text size", hint: size, items: ["Small", "Medium", "Large"].map((t) => ({ label: t, onSelect: () => setSize(t) })) },
          { label: "Export…", disabled: true },
        ]}
      />
      <p className="text-sm text-su-muted" aria-live="polite">
        {theme} · {size}
      </p>
    </div>
  );
}
