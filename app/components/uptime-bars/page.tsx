import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { UptimeBarsDemo } from "./demo";

const entry = getEntry("uptime-bars");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <UptimeBarsDemo />
    </DemoStage>
  );
}
