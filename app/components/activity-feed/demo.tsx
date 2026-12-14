"use client";

import { useState } from "react";
import { ActivityFeed, type FeedItem } from "@/components/activity-feed";

const SEED: FeedItem[] = [
  { id: "1", actor: "Maya Chen", action: "merged", target: "#482 Faster image uploads", time: "9:41", group: "Today" },
  { id: "2", actor: "Tomás Ruiz", action: "commented on", target: "Q1 roadmap", detail: "Can we move search ahead of the billing work?", time: "9:12", group: "Today" },
  { id: "3", actor: "Priya Nair", action: "deployed", target: "web 4.17.2 to production", time: "8:30", group: "Today" },
  { id: "4", actor: "Jonas Weber", action: "closed", target: "#470 Safari date picker overflow", time: "17:55", group: "Yesterday" },
  { id: "5", actor: "Aiko Tanaka", action: "invited", target: "Leah Brooks to Design", time: "16:20", group: "Yesterday" },
  { id: "6", actor: "Maya Chen", action: "opened", target: "#481 Retry failed uploads", time: "14:02", group: "Yesterday" },
  { id: "7", actor: "Sam Okafor", action: "resolved", target: "Incident 212: slow checkout", detail: "Root cause was a missing index on orders.created_at.", time: "11:47", group: "Yesterday" },
];

const INCOMING: Omit<FeedItem, "id" | "time" | "group">[] = [
  { actor: "Leah Brooks", action: "commented on", target: "#482 Faster image uploads", detail: "Looks great on the slow 3G profile too." },
  { actor: "Priya Nair", action: "deployed", target: "web 4.18.0 to production" },
  { actor: "Tomás Ruiz", action: "moved", target: "Search v2 to In progress" },
  { actor: "Aiko Tanaka", action: "approved", target: "#483 New onboarding copy" },
];

export function ActivityFeedDemo({ compact = false }: { compact?: boolean }) {
  const [items, setItems] = useState(SEED);
  const [next, setNext] = useState(0);
  const add = () => {
    const base = INCOMING[next % INCOMING.length]!;
    setItems((list) => [{ ...base, id: `n${next}`, time: "now", group: "Today" }, ...list]);
    setNext((n) => n + 1);
  };
  return (
    <div className="flex w-[min(32rem,calc(100vw-3rem))] flex-col items-center gap-4">
      <ActivityFeed items={items} className={compact ? "h-[20rem]" : "h-[28rem]"} />
      <button
        type="button"
        onClick={add}
        className="min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium text-su-accent outline-none hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        Simulate new activity
      </button>
      {!compact && <p className="text-sm text-su-muted">Scroll down first: new activity waits for you.</p>}
    </div>
  );
}
