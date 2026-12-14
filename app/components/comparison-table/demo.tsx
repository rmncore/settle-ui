"use client";

import { Button } from "@/components/button";
import { ComparisonTable } from "@/components/comparison-table";

const PLANS = [
  { id: "starter", name: "Starter", price: "$0", note: "for individuals" },
  { id: "pro", name: "Pro", price: "$12", note: "per seat / month" },
  { id: "business", name: "Business", price: "$24", note: "per seat / month" },
];

const FEATURES = [
  { name: "Projects", values: { starter: "3", pro: "Unlimited", business: "Unlimited" } },
  { name: "Storage", values: { starter: "2 GB", pro: "100 GB", business: "1 TB" } },
  { name: "Real-time collaboration", values: { starter: true, pro: true, business: true } },
  { name: "Version history", values: { starter: "7 days", pro: "90 days", business: "Unlimited" } },
  { name: "Offline access", values: { starter: true, pro: true, business: true } },
  { name: "Single sign-on", values: { starter: false, pro: false, business: true } },
  { name: "Audit log", values: { starter: false, pro: false, business: true } },
  { name: "Priority support", values: { starter: false, pro: true, business: true } },
];

export function ComparisonTableDemo() {
  return (
    <div className="w-full max-w-3xl">
      <ComparisonTable
        caption="Plan comparison"
        plans={PLANS}
        features={FEATURES}
        defaultValue="pro"
        action={(p, on) => (
          <Button size="sm" variant={on ? "primary" : "secondary"}>
            {p.price === "$0" ? "Start free" : `Choose ${p.name}`}
          </Button>
        )}
      />
    </div>
  );
}
