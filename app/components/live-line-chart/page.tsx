import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { LiveLineChartDemo } from "./demo";

const entry = getEntry("live-line-chart");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <LiveLineChartDemo />
    </DemoStage>
  );
}
