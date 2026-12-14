import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { SegmentedControlDemo } from "./demo";

const entry = getEntry("segmented-control");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <SegmentedControlDemo />
    </DemoStage>
  );
}
