import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { DragToConfirmDemo } from "./demo";

const entry = getEntry("drag-to-confirm");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <DragToConfirmDemo />
    </DemoStage>
  );
}
