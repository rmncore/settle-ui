import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { DependencyTraceDemo } from "./demo";

const entry = getEntry("dependency-trace");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <DependencyTraceDemo />
    </DemoStage>
  );
}