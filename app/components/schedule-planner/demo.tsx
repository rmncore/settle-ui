"use client";

import { SchedulePlanner, type ScheduleEvent } from "@/components/schedule-planner";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

const EVENTS: ScheduleEvent[] = [
  { id: "standup-1", title: "Standup", day: 0, start: h(9), end: h(9, 15) },
  { id: "standup-2", title: "Standup", day: 1, start: h(9), end: h(9, 15) },
  { id: "standup-3", title: "Standup", day: 2, start: h(9), end: h(9, 15) },
  { id: "review", title: "Design review: checkout", day: 1, start: h(10, 30), end: h(11, 30), tone: "accent" },
  { id: "focus", title: "Focus: search v2", day: 0, start: h(13), end: h(15, 30) },
  { id: "lunch", title: "Lunch with Priya", day: 2, start: h(12, 30), end: h(13, 30) },
  { id: "interview", title: "Interview: iOS engineer", day: 2, start: h(15), end: h(16) },
  { id: "one-on-one", title: "1:1 Maya", day: 3, start: h(11), end: h(11, 30) },
  { id: "planning", title: "Sprint planning", day: 4, start: h(10), end: h(11, 30) },
];

export function SchedulePlannerDemo({ compact = false }: { compact?: boolean }) {
  return (
    <SchedulePlanner
      days={compact ? ["Mon 14", "Tue 15", "Wed 16"] : ["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18"]}
      defaultValue={compact ? EVENTS.filter((e) => e.day < 3) : EVENTS}
      startHour={compact ? 9 : 8}
      endHour={compact ? 15 : 18}
      hourHeight={compact ? 44 : 56}
      label="Week of 14 December"
      className={compact ? "w-[min(30rem,calc(100vw-3rem))]" : "w-[min(56rem,calc(100vw-3rem))]"}
    />
  );
}
