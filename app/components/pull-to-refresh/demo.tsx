"use client";

import { useState } from "react";
import { PullToRefresh } from "@/components/pull-to-refresh";

/** Simulated network time for the demo. */
const LOAD_MS = 1200;

const MAIL = [
  { from: "Northwind Billing", subject: "Your December invoice is ready" },
  { from: "Maya Chen", subject: "Re: Q3 roadmap review" },
  { from: "Leo Park", subject: "Brand guidelines v2" },
  { from: "Travel Desk", subject: "Lisbon trip itinerary" },
  { from: "Ines Duarte", subject: "Pricing page copy" },
  { from: "Sam Ortiz", subject: "Launch notes draft" },
];

export function PullToRefreshDemo() {
  const [mail, setMail] = useState(MAIL.slice(1));
  return (
    <div className="w-full max-w-sm">
      <PullToRefresh
        className="h-80 rounded-su-xl border border-su-border"
        onRefresh={async () => {
          await new Promise((r) => setTimeout(r, LOAD_MS));
          setMail((m) => (m.length < MAIL.length ? [MAIL[0]!, ...m] : m));
        }}
      >
        <ul data-mail-list="">
          {mail.map((m) => (
            <li key={m.subject} className="border-b border-su-border px-5 py-4">
              <p className="text-sm font-medium">{m.from}</p>
              <p className="text-sm text-su-muted">{m.subject}</p>
            </li>
          ))}
        </ul>
      </PullToRefresh>
      <p className="mt-3 text-center text-xs text-su-muted">Drag the list down to check for new mail.</p>
    </div>
  );
}
