import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { StatusPillDemo } from "./demo";

const entry = getEntry("status-pill");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <StatusPillDemo />
    </DemoStage>
  );
}
