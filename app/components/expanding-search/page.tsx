import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { ExpandingSearchDemo } from "./demo";

const entry = getEntry("expanding-search");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <ExpandingSearchDemo />
    </DemoStage>
  );
}
