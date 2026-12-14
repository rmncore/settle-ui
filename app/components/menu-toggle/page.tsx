import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { MenuToggleDemo } from "./demo";

const entry = getEntry("menu-toggle");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <MenuToggleDemo />
    </DemoStage>
  );
}
