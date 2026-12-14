"use client";

import { WalletCard } from "@/components/wallet-card";

export function WalletCardDemo({ compact = false }: { compact?: boolean }) {
  return (
    <WalletCard
      name="Everyday"
      kind="Debit"
      balance={4826.17}
      holder="Mira Okafor"
      last4="4821"
      expiry="09/29"
      className={compact ? "max-w-[19rem]" : undefined}
    />
  );
}
