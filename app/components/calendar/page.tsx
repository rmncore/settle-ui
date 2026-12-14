import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { CalendarDemo } from "./demo";

const entry = getEntry("calendar");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <CalendarDemo />
    </DemoStage>
  );
}
