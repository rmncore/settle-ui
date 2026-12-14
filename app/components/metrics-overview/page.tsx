import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { MetricsOverviewDemo } from "./demo";

const entry = getEntry("metrics-overview");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <MetricsOverviewDemo />
    </DemoStage>
  );
}
