import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { BranchingMenuDemo } from "./demo";

const entry = getEntry("branching-menu");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <BranchingMenuDemo />
    </DemoStage>
  );
}
