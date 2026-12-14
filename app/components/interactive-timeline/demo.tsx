"use client";

import { InteractiveTimeline, type TimelineEvent } from "@/components/interactive-timeline";

const EVENTS: TimelineEvent[] = [
  { id: "2014", date: "2014", title: "A workshop under a railway arch", body: "Two mechanics rebuilding second-hand frames for commuters in Leeds." },
  { id: "2016", date: "2016", title: "The first Halden frame", body: "A steel commuter with a belt drive and mudguards fitted as standard. 340 built by hand." },
  { id: "2018", date: "2018", title: "Repairs by post", body: "Send a wheel, get it back trued in four days. It became half the business." },
  { id: "2020", date: "2020", title: "Twelve thousand riders", body: "Demand tripled in a year. We opened a second workshop instead of outsourcing." },
  { id: "2022", date: "2022", title: "Parts for ten years", body: "Every component we sell is now guaranteed to be stocked for a decade." },
  { id: "2024", date: "2024", title: "The electric Halden", body: "A 17 kg e-bike with a battery you can carry upstairs and replace with a hex key." },
  { id: "2026", date: "2026", title: "Workshops in four cities", body: "Leeds, Glasgow, Bristol and Utrecht. Same mechanics, same four-day promise." },
];

export function InteractiveTimelineDemo({ compact = false }: { compact?: boolean }) {
  return (
    <InteractiveTimeline
      events={EVENTS}
      defaultValue="2020"
      label="Halden Cycles history"
      spacing={compact ? 120 : 152}
      className={compact ? "w-[min(30rem,calc(100vw-3rem))]" : "w-[min(56rem,calc(100vw-3rem))]"}
    />
  );
}
