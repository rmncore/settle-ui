import type { Metadata } from "next";
import { groupedRegistry, registry } from "@/registry";
import { Catalogue } from "./_catalogue/catalogue";

export const metadata: Metadata = {
  title: "Components",
  description: "Every settle-ui component, grouped by what it is for.",
};

export default function ComponentsPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-32">
      <header className="pb-12 pt-[clamp(3rem,10vh,7rem)]">
        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
          Components
        </h1>
        <p className="mt-4 max-w-xl text-lg text-pretty text-su-muted">
          {registry.length} components, each with its own page to drag, scroll and tab through.
        </p>
      </header>
      <Catalogue groups={groupedRegistry()} />
    </main>
  );
}
