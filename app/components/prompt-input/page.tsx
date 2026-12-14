import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { PromptInputDemo } from "./demo";

const entry = getEntry("prompt-input");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <PromptInputDemo />
    </DemoStage>
  );
}