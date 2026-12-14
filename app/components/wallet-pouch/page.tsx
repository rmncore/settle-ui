import type { Metadata } from "next";
import { getEntry } from "@/registry";
import { DemoStage } from "../demo-stage";
import { WalletPouchDemo } from "./demo";

const entry = getEntry("wallet-pouch");
export const metadata: Metadata = { title: entry.name, description: entry.description };

export default function Page() {
  return (
    <DemoStage entry={entry}>
      <WalletPouchDemo />
    </DemoStage>
  );
}
