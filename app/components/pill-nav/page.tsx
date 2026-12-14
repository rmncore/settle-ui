import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { PillNavDemo } from "./demo";

const entry = getEntry("pill-nav");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <PillNavDemo />
    </DemoStage>
  );
}
