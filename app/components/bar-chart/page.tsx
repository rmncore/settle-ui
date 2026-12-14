import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { BarChartDemo } from "./demo";

const entry = getEntry("bar-chart");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <BarChartDemo />
    </DemoStage>
  );
}
