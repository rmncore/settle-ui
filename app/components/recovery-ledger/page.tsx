import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { RecoveryLedgerDemo } from "./demo";

const entry = getEntry("recovery-ledger");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <RecoveryLedgerDemo />
    </DemoStage>
  );
}