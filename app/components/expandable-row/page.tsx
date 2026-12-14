import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { ExpandableRowDemo } from "./demo";

const entry = getEntry("expandable-row");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <ExpandableRowDemo />
    </DemoStage>
  );
}
