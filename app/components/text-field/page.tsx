import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { TextFieldDemo } from "./demo";

const entry = getEntry("text-field");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <TextFieldDemo />
    </DemoStage>
  );
}
