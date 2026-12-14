import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { PaymentStatusDemo } from "./demo";

const entry = getEntry("payment-status");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <PaymentStatusDemo />
    </DemoStage>
  );
}
