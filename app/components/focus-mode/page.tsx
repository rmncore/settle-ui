import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { FocusModeDemo } from "./demo";

const entry = getEntry("focus-mode");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <FocusModeDemo />
    </DemoStage>
  );
}
