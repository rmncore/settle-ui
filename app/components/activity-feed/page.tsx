import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { ActivityFeedDemo } from "./demo";

const entry = getEntry("activity-feed");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <ActivityFeedDemo />
    </DemoStage>
  );
}