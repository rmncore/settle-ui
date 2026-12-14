"use client";

import { Breadcrumb } from "@/components/breadcrumb";

export function BreadcrumbDemo() {
  return (
    <div className="flex flex-col items-start gap-6">
      <Breadcrumb
        items={[
          { label: "Store", href: "#store" },
          { label: "Mac", href: "#mac" },
          { label: "MacBook Air", href: "#air" },
        ]}
      />
      <Breadcrumb
        items={[
          { label: "Home", href: "#home" },
          { label: "Support", href: "#support" },
          { label: "Mac", href: "#support-mac" },
          { label: "Battery", href: "#battery" },
          { label: "Service options", href: "#service" },
        ]}
      />
    </div>
  );
}
