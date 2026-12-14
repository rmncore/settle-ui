"use client";

import { PillNav } from "@/components/pill-nav";

export function PillNavDemo() {
  return (
    <PillNav
      defaultValue="overview"
      onValueChange={(_, e) => e.preventDefault()}
      items={[
        { value: "overview", label: "Overview", href: "#overview" },
        { value: "design", label: "Design", href: "#design" },
        { value: "specs", label: "Tech Specs", href: "#specs" },
        { value: "buy", label: "Buy", href: "#buy" },
      ]}
    />
  );
}
