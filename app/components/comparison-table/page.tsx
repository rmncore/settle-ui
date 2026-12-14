import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { ComparisonTableDemo } from "./demo";

const entry = getEntry("comparison-table");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <ComparisonTableDemo />
    </DemoStage>
  );
}
