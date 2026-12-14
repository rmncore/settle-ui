import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { SelectionBarDemo } from "./demo";

const entry = getEntry("selection-bar");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <SelectionBarDemo />
    </DemoStage>
  );
}
