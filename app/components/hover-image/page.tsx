import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { HoverImageDemo } from "./demo";

const entry = getEntry("hover-image");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <HoverImageDemo />
    </DemoStage>
  );
}
