"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { CommandMenu } from "@/components/command-menu";

export function CommandMenuDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("Press ⌘K or Ctrl+K");
  const cmd = (id: string, label: string, group: string, hint?: string, keywords?: string[]) => ({
    id,
    label,
    group,
    hint,
    keywords,
    onSelect: () => setLast(label),
  });
  return (
    <div className="flex flex-col items-center gap-4">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open command menu
      </Button>
      <p className="text-sm text-su-muted" aria-live="polite">
        {last}
      </p>
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        commands={[
          cmd("doc", "New document", "Create", "⌘N"),
          cmd("folder", "New folder", "Create", "⇧⌘N"),
          cmd("invite", "Invite teammates", "Team", undefined, ["share", "members"]),
          cmd("billing", "Billing and invoices", "Settings", undefined, ["payment", "plan"]),
          cmd("theme", "Switch appearance", "Settings", undefined, ["dark", "light"]),
          cmd("shortcuts", "Keyboard shortcuts", "Help", "?"),
        ]}
      />
    </div>
  );
}
