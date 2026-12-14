import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { RollingNumberDemo } from "./demo";

const entry = getEntry("rolling-number");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <RollingNumberDemo />
    </DemoStage>
  );
}
