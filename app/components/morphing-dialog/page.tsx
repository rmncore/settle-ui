import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { MorphingDialogDemo } from "./demo";

const entry = getEntry("morphing-dialog");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <MorphingDialogDemo />
    </DemoStage>
  );
}
