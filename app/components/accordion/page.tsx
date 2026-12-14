import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { AccordionDemo } from "./demo";

const entry = getEntry("accordion");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <AccordionDemo />
    </DemoStage>
  );
}
