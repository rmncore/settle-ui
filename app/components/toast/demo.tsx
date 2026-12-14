"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/button";
import { toast, Toaster } from "@/components/toast";

const MESSAGES = [
  "Your order has shipped",
  "Weekly team sync moved to 3 PM",
  "Invoice #2041 is ready",
  "Lisa shared “Q3 Roadmap” with you",
];

export function ToastDemo({ compact = false }: { compact?: boolean }) {
  const [inbox, setInbox] = useState(MESSAGES.length);
  const n = useRef(0);

  const archive = () => {
    const subject = MESSAGES[n.current++ % MESSAGES.length]!;
    setInbox((c) => c - 1);
    toast({
      title: "Message archived",
      description: subject,
      action: { label: "Undo", onClick: () => setInbox((c) => c + 1) },
    });
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-sm text-su-muted">
        Inbox · <span className="tabular-nums">{inbox}</span> messages
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="primary" onClick={archive}>
          Archive message
        </Button>
        <Button variant="secondary" onClick={() => toast({ title: "Draft saved", description: "Synced to all your devices." })}>
          Save draft
        </Button>
      </div>
      <Toaster className={compact ? "absolute" : undefined} />
    </div>
  );
}
