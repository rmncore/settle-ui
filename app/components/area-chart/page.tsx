import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { AreaChartDemo } from "./demo";

const entry = getEntry("area-chart");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <AreaChartDemo />
    </DemoStage>
  );
}
