import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { DashboardShellDemo } from "./demo";

const entry = getEntry("dashboard-shell");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <DashboardShellDemo />
    </DemoStage>
  );
}
