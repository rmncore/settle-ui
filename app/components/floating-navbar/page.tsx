import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { FloatingNavbarDemo } from "./demo";

const entry = getEntry("floating-navbar");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <FloatingNavbarDemo />
    </DemoStage>
  );
}
