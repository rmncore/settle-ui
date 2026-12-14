import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { MegaMenuDemo } from "./demo";

const entry = getEntry("mega-menu");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <MegaMenuDemo />
    </DemoStage>
  );
}
