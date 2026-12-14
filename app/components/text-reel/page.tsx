import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { TextReelDemo } from "./demo";

const entry = getEntry("text-reel");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <TextReelDemo />
    </DemoStage>
  );
}
