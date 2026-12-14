import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { ActivityHeatmapDemo } from "./demo";

const entry = getEntry("activity-heatmap");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <ActivityHeatmapDemo />
    </DemoStage>
  );
}
