import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { VelocityMarqueeDemo } from "./demo";

const entry = getEntry("velocity-marquee");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry} flow>
      <VelocityMarqueeDemo />
    </DemoStage>
  );
}
