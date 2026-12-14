"use client";

import { useState } from "react";
import { DashboardShell, type DashboardNavSection } from "@/components/dashboard-shell";
import { cn } from "@/lib/cn";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const icons = {
  inbox: (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden {...stroke}>
      <path d="M3 11.5V15a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 17 15v-3.5" />
      <path d="M3 11.5 5.2 4.6A1.5 1.5 0 0 1 6.6 3.5h6.8a1.5 1.5 0 0 1 1.4 1.1l2.2 6.9h-4l-1 2h-4l-1-2H3Z" />
    </svg>
  ),
  mine: (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden {...stroke}>
      <circle cx="10" cy="10" r="6.5" />
      <circle cx="10" cy="10" r="2" fill="currentColor" stroke="none" />
    </svg>
  ),
  active: (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden {...stroke}>
      <circle cx="10" cy="10" r="6.5" />
      <path d="M10 3.5a6.5 6.5 0 0 1 0 13Z" fill="currentColor" stroke="none" />
    </svg>
  ),
  backlog: (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden {...stroke}>
      <circle cx="10" cy="10" r="6.5" strokeDasharray="2.6 2.4" />
    </svg>
  ),
  project: (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden {...stroke}>
      <rect x="4" y="4" width="12" height="12" rx="3" />
    </svg>
  ),
};

const SECTIONS: DashboardNavSection[] = [
  {
    items: [
      { value: "inbox", label: "Inbox", icon: icons.inbox, badge: 3 },
      { value: "mine", label: "My issues", icon: icons.mine, badge: 7 },
    ],
  },
  {
    label: "Views",
    items: [
      { value: "active", label: "Active", icon: icons.active },
      { value: "backlog", label: "Backlog", icon: icons.backlog },
    ],
  },
  {
    label: "Projects",
    items: [
      { value: "ios", label: "iOS 4.2 release", icon: icons.project },
      { value: "billing", label: "Billing migration", icon: icons.project },
    ],
  },
];

type Status = "todo" | "progress" | "done" | "backlog";

interface Issue {
  id: string;
  title: string;
  status: Status;
  assignee: string;
  updated: string;
  views: string[];
}

const ISSUES: Issue[] = [
  { id: "KES-214", title: "Receipt emails show the wrong currency for CHF accounts", status: "progress", assignee: "RL", updated: "12 min ago", views: ["inbox", "mine", "active", "billing"] },
  { id: "KES-209", title: "Offline drafts lost after force-quit on iPadOS 18", status: "todo", assignee: "RL", updated: "1 h ago", views: ["inbox", "mine", "active", "ios"] },
  { id: "KES-207", title: "Proration rounding differs between web and API", status: "progress", assignee: "JM", updated: "3 h ago", views: ["active", "billing"] },
  { id: "KES-201", title: "Share sheet title truncates long project names", status: "todo", assignee: "RL", updated: "Yesterday", views: ["inbox", "mine", "active", "ios"] },
  { id: "KES-198", title: "Migrate legacy coupons to the new pricing tables", status: "todo", assignee: "AK", updated: "Yesterday", views: ["active", "billing"] },
  { id: "KES-190", title: "Widget doesn't refresh after the device wakes", status: "done", assignee: "RL", updated: "Mon", views: ["mine", "ios"] },
  { id: "KES-186", title: "Dunning emails for failed SEPA payments", status: "backlog", assignee: "JM", updated: "Mon", views: ["backlog", "billing"] },
  { id: "KES-173", title: "Haptics on the swipe-to-archive gesture", status: "backlog", assignee: "RL", updated: "Last week", views: ["mine", "backlog", "ios"] },
  { id: "KES-166", title: "Invoice PDFs: add VAT ID for EU customers", status: "done", assignee: "AK", updated: "Last week", views: ["billing"] },
];

function StatusIcon({ status }: { status: Status }) {
  const label = { todo: "To do", progress: "In progress", done: "Done", backlog: "Backlog" }[status];
  return (
    <svg viewBox="0 0 16 16" className={cn("size-4 shrink-0", status === "progress" ? "text-su-accent" : "text-su-muted")} role="img" aria-label={label}>
      {status === "backlog" ? (
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="2.2 2" />
      ) : (
        <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth={1.5} />
      )}
      {status === "progress" && <path d="M8 4.5a3.5 3.5 0 0 1 0 7Z" fill="currentColor" />}
      {status === "done" && <path d="m5.6 8.2 1.6 1.6 3.2-3.4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

function IssueList({ view, compact }: { view: string; compact: boolean }) {
  const issues = ISSUES.filter((issue) => issue.views.includes(view));
  if (issues.length === 0) {
    return <p className="px-6 py-16 text-center text-sm text-su-muted">Nothing here. Enjoy the quiet.</p>;
  }
  return (
    <ul className="divide-y divide-su-border">
      {issues.slice(0, compact ? 5 : undefined).map((issue) => (
        <li key={issue.id} className="flex min-h-12 items-center gap-3 px-5 text-sm">
          <StatusIcon status={issue.status} />
          <span className="w-16 shrink-0 tabular-nums text-su-muted">{issue.id}</span>
          <span className={cn("min-w-0 flex-1 truncate", issue.status === "done" && "text-su-muted")}>{issue.title}</span>
          <span className="hidden shrink-0 text-xs text-su-muted sm:block">{issue.updated}</span>
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-full bg-su-border text-[10px] font-semibold"
          >
            {issue.assignee}
          </span>
          <span className="sr-only">Assigned to {issue.assignee}</span>
        </li>
      ))}
    </ul>
  );
}

function KestrelMark() {
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden>
      <rect width="28" height="28" rx="8" fill="var(--su-fg)" />
      <path d="M8 19 14 8l6 11" fill="none" stroke="var(--su-bg)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Account() {
  return (
    <div className="flex h-11 items-center gap-3 ps-[18px] text-sm">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-su-border text-[11px] font-semibold">RL</span>
      <span className="min-w-0 truncate">
        <span className="font-medium">Rosa Lindqvist</span>
        <span className="block truncate text-xs text-su-muted">Kestrel · Mobile team</span>
      </span>
    </div>
  );
}

export function DashboardShellDemo({ compact = false }: { compact?: boolean }) {
  const [view, setView] = useState("inbox");

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-su-lg border border-su-border shadow-su-md",
        compact ? "h-[22rem] max-w-3xl" : "h-[min(42rem,78svh)] max-w-5xl",
      )}
    >
      <DashboardShell
        sections={SECTIONS}
        value={view}
        onValueChange={setView}
        brand={{ name: "Kestrel", mark: <KestrelMark /> }}
        footer={compact ? undefined : <Account />}
        actions={
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-full border border-su-border px-3.5 text-sm font-medium outline-none transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent"
          >
            New issue
          </button>
        }
      >
        <IssueList view={view} compact={compact} />
      </DashboardShell>
    </div>
  );
}
