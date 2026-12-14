import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { DiscoverButtonDemo } from "./demo";

const entry = getEntry("discover-button");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <DiscoverButtonDemo />
    </DemoStage>
  );
}
