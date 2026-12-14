import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { AiResponseDemo } from "./demo";

const entry = getEntry("ai-response");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <AiResponseDemo />
    </DemoStage>
  );
}