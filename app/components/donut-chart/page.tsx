import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { DonutChartDemo } from "./demo";

const entry = getEntry("donut-chart");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <DonutChartDemo />
    </DemoStage>
  );
}
