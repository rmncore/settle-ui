import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { StepperDemo } from "./demo";

const entry = getEntry("stepper");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <StepperDemo />
    </DemoStage>
  );
}
