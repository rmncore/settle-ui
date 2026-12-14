"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { NotificationBell } from "@/components/notification-bell";

const INCOMING = [
  { who: "Maya Chen", what: "commented on Q3 Roadmap" },
  { who: "Leo Park", what: "shared Brand guidelines with you" },
  { who: "Ines Duarte", what: "assigned you Pricing page copy" },
  { who: "Sam Ortiz", what: "mentioned you in Launch notes" },
];

export function NotificationBellDemo() {
  const [items, setItems] = useState(INCOMING.slice(0, 1));
  const [unread, setUnread] = useState(1);
  return (
    <div className="flex min-h-72 flex-col items-center gap-4 self-start pt-4">
      <div className="flex items-center gap-3">
        <NotificationBell count={unread} onOpen={() => setUnread(0)}>
          <ul className="p-2">
            {items.map((n) => (
              <li key={n.who + n.what} className="rounded-su-md px-3 py-2.5 text-sm">
                <span className="font-medium">{n.who}</span> <span className="text-su-muted">{n.what}</span>
              </li>
            ))}
          </ul>
        </NotificationBell>
        <Button
          size="sm"
          variant="secondary"
          disabled={items.length >= INCOMING.length}
          onClick={() => {
            setItems((l) => [INCOMING[l.length]!, ...l]);
            setUnread((u) => u + 1);
          }}
        >
          Simulate new
        </Button>
      </div>
    </div>
  );
}
