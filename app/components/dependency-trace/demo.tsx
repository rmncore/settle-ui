"use client";

import { DependencyTrace, type TraceNode } from "@/components/dependency-trace";

const SERVICES: TraceNode[] = [
  { id: "web", label: "web", detail: "Next.js · 3 regions", dependsOn: ["gateway"] },
  { id: "ios", label: "ios-app", detail: "v6.2 · 41% of traffic", dependsOn: ["gateway"] },
  { id: "admin", label: "admin", detail: "Internal", dependsOn: ["reports", "auth"] },
  { id: "gateway", label: "api-gateway", detail: "p95 38 ms", dependsOn: ["auth", "checkout", "search"] },
  { id: "reports", label: "reports", detail: "Nightly batch", dependsOn: ["warehouse"] },
  { id: "auth", label: "auth", detail: "p95 22 ms", dependsOn: ["postgres", "redis"] },
  { id: "checkout", label: "checkout", detail: "p95 140 ms", dependsOn: ["payments", "inventory"] },
  { id: "search", label: "search", detail: "p95 61 ms", dependsOn: ["opensearch"] },
  { id: "payments", label: "payments", status: "degraded", detail: "p95 840 ms", dependsOn: ["postgres"] },
  { id: "inventory", label: "inventory", detail: "p95 45 ms", dependsOn: ["postgres", "redis"] },
  { id: "postgres", label: "postgres", detail: "Primary + 2 replicas" },
  { id: "redis", label: "redis", detail: "Cache" },
  { id: "opensearch", label: "opensearch", status: "down", detail: "Node 2 of 3" },
  { id: "warehouse", label: "warehouse", detail: "Columnar" },
];

export function DependencyTraceDemo({ compact = false }: { compact?: boolean }) {
  return (
    <DependencyTrace
      nodes={compact ? SERVICES.filter((s) => !["admin", "reports", "warehouse", "ios"].includes(s.id)) : SERVICES}
      defaultValue={compact ? null : "payments"}
      label="Storefront services"
      className={compact ? "w-[min(40rem,calc(100vw-3rem))]" : "w-[min(60rem,calc(100vw-3rem))]"}
    />
  );
}
