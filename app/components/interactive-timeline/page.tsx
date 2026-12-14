import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { InteractiveTimelineDemo } from "./demo";

const entry = getEntry("interactive-timeline");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <InteractiveTimelineDemo />
    </DemoStage>
  );
}