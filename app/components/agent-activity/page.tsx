import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { AgentActivityDemo } from "./demo";

const entry = getEntry("agent-activity");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <AgentActivityDemo />
    </DemoStage>
  );
}