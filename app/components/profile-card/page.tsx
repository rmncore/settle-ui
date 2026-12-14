import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { ProfileCardDemo } from "./demo";

const entry = getEntry("profile-card");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <ProfileCardDemo />
    </DemoStage>
  );
}
