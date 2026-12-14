"use client";

import { useState } from "react";
import { SessionList, type Session } from "@/components/session-list";

const SESSIONS: Session[] = [
  { id: "arc", device: "laptop", name: "Arc on macOS", location: "Ahmedabad, India", address: "198.51.100.188", lastActive: "Active now", current: true },
  { id: "chrome", device: "desktop", name: "Chrome on Windows 11", location: "Mumbai, India", address: "192.0.2.148", lastActive: "Active now" },
  { id: "safari", device: "phone", name: "Safari on iPhone 16", location: "Pune, India", lastActive: "2 hours ago" },
  { id: "firefox", device: "laptop", name: "Firefox on Linux", location: "Berlin, Germany", address: "203.0.113.109", lastActive: "Last active yesterday", newLocation: true },
];

export function SessionListDemo({ compact = false }: { compact?: boolean }) {
  const [sessions, setSessions] = useState(SESSIONS);
  return (
    <div className="flex w-[min(30rem,calc(100vw-3rem))] flex-col items-center gap-6">
      <SessionList
        sessions={sessions}
        onSignOut={(id) => setSessions((s) => s.filter((x) => x.id !== id))}
        onSignOutOthers={() => setSessions((s) => s.filter((x) => x.current))}
      />
      {!compact && (
        <button
          type="button"
          disabled={sessions.length === SESSIONS.length}
          onClick={() => setSessions(SESSIONS)}
          className="min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium text-su-accent outline-none hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent disabled:cursor-default disabled:opacity-0"
        >
          Restore sessions
        </button>
      )}
    </div>
  );
}
