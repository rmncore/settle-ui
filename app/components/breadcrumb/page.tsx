import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { BreadcrumbDemo } from "./demo";

const entry = getEntry("breadcrumb");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <BreadcrumbDemo />
    </DemoStage>
  );
}
