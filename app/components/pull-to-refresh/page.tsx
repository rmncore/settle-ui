import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { PullToRefreshDemo } from "./demo";

const entry = getEntry("pull-to-refresh");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <PullToRefreshDemo />
    </DemoStage>
  );
}
