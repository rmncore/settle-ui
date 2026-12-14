"use client";

import { WalletPouch, type PouchAccount } from "@/components/wallet-pouch";

const ACCOUNTS: PouchAccount[] = [
  { id: "everyday", name: "Everyday", balance: 4826.17, last4: "4821" },
  { id: "savings", name: "Savings", balance: 18240.5, last4: "0937" },
  { id: "travel", name: "Travel", balance: 1312.0, last4: "6604" },
];

export function WalletPouchDemo({ compact = false }: { compact?: boolean }) {
  return <WalletPouch accounts={ACCOUNTS} label="Wallet" className={compact ? "max-w-[19rem]" : undefined} />;
}
