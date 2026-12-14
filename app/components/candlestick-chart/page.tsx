import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { CandlestickChartDemo } from "./demo";

const entry = getEntry("candlestick-chart");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <CandlestickChartDemo />
    </DemoStage>
  );
}
