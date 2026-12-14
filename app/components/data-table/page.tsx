import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { DataTableDemo } from "./demo";

const entry = getEntry("data-table");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <DataTableDemo />
    </DemoStage>
  );
}
