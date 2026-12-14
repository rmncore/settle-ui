import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { NotificationBellDemo } from "./demo";

const entry = getEntry("notification-bell");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <NotificationBellDemo />
    </DemoStage>
  );
}
