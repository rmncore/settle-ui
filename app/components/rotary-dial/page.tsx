import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { RotaryDialDemo } from "./demo";

const entry = getEntry("rotary-dial");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <RotaryDialDemo />
    </DemoStage>
  );
}
