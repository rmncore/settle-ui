import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { MorphingIconDemo } from "./demo";

const entry = getEntry("morphing-icon");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <MorphingIconDemo />
    </DemoStage>
  );
}
