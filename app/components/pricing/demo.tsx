"use client";

import { Pricing, type PricingPlan } from "@/components/pricing";

const PLANS: PricingPlan[] = [
  {
    id: "personal",
    name: "Personal",
    description: "For your own projects.",
    price: { monthly: 0, yearly: 0 },
    features: ["3 projects", "1 GB storage", "Community support"],
    cta: "Start for free",
  },
  {
    id: "team",
    name: "Team",
    description: "For small teams shipping together.",
    price: { monthly: 15, yearly: 12 },
    features: ["Everything in Personal, plus:", "Unlimited projects", "100 GB storage", "Shared libraries", "Priority email support"],
    cta: "Try Team free for 14 days",
    featured: true,
  },
  {
    id: "business",
    name: "Business",
    description: "For companies with more to manage.",
    price: { monthly: 39, yearly: 32 },
    features: ["Everything in Team, plus:", "Single sign-on", "Audit log", "1 TB storage", "Dedicated success manager"],
    cta: "Contact sales",
  },
];

export function PricingDemo({ compact = false }: { compact?: boolean }) {
  return (
    <Pricing
      title={compact ? undefined : "Plans that grow with you"}
      plans={compact ? PLANS.slice(1, 2) : PLANS}
      className={compact ? "w-[min(20rem,calc(100vw-3rem))]" : "w-[min(64rem,calc(100vw-3rem))]"}
    />
  );
}
