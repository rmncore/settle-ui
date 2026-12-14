import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { ScrollProgressNavDemo } from "./demo";

const entry = getEntry("scroll-progress-nav");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <ScrollProgressNavDemo />
    </DemoStage>
  );
}
