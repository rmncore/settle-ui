"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { PaymentStatus, type PaymentState } from "@/components/payment-status";
import { SegmentedControl } from "@/components/segmented-control";

/** How long the demo "processes" before settling. */
const PROCESS_MS = 1800;

export function PaymentStatusDemo({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<PaymentState>("processing");
  const [outcome, setOutcome] = useState<"succeeded" | "failed">("succeeded");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const run = (to: "succeeded" | "failed") => {
    clearTimeout(timer.current);
    setStatus("processing");
    timer.current = setTimeout(() => setStatus(to), PROCESS_MS);
  };

  useEffect(() => {
    timer.current = setTimeout(() => setStatus("succeeded"), PROCESS_MS);
    return () => clearTimeout(timer.current);
  }, []);

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <PaymentStatus
        status={status}
        amount={184.5}
        payee="Northwind Coffee Roasters"
        details={[
          { label: "Date", value: "Dec 13, 2026, 4:12 PM" },
          { label: "Method", value: "Debit •••• 4821" },
          { label: "Reference", value: "NW-30871" },
        ]}
        errorMessage="Your bank declined the payment. Your card wasn't charged."
        actions={{
          succeeded: <Button variant="secondary">View receipt</Button>,
          failed: <Button onClick={() => run("succeeded")}>Try again</Button>,
        }}
      />
      {!compact && (
        <div className="flex items-center gap-3 text-sm text-su-muted">
          <span>Simulate</span>
          <SegmentedControl.Root
            aria-label="Simulated outcome"
            value={outcome}
            onValueChange={(v) => {
              const to = v as "succeeded" | "failed";
              setOutcome(to);
              run(to);
            }}
          >
            <SegmentedControl.Item value="succeeded" className="px-3 text-xs">
              Success
            </SegmentedControl.Item>
            <SegmentedControl.Item value="failed" className="px-3 text-xs">
              Decline
            </SegmentedControl.Item>
          </SegmentedControl.Root>
          <Button variant="ghost" size="sm" onClick={() => run(outcome)}>
            Replay
          </Button>
        </div>
      )}
    </div>
  );
}
