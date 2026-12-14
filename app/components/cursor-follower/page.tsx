import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { CursorFollowerDemo } from "./demo";

const entry = getEntry("cursor-follower");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <CursorFollowerDemo />
    </DemoStage>
  );
}
