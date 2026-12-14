import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { SchedulePlannerDemo } from "./demo";

const entry = getEntry("schedule-planner");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <SchedulePlannerDemo />
    </DemoStage>
  );
}