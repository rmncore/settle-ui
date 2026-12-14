import Link from "next/link";
import type { ReactNode } from "react";
import { getCategory, type RegistryEntry } from "@/registry";

/** Full-screen demo layout: headline, one line of context, the component centred. */
export function DemoStage({
  entry,
  children,
  flow = false,
}: {
  entry: RegistryEntry;
  children: ReactNode;
  /** For scroll demos: let the content flow at full width instead of centring it. */
  flow?: boolean;
}) {
  const category = getCategory(entry.category);
  return (
    // 4.25rem = the site header (h-17), so the stage fills exactly one screen below it.
    <main className="mx-auto flex min-h-[calc(100svh-4.25rem)] max-w-6xl flex-col items-center px-6 pb-24">
      <div className="pt-[clamp(3rem,10vh,7rem)] text-center">
        <Link
          href={`/components?category=${category.id}`}
          className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          {category.name}
        </Link>
        <h1 className="mt-1 text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
          {entry.name}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-pretty text-su-muted">{entry.description}</p>
      </div>
      <div className={flow ? "w-full py-16" : "flex w-full flex-1 items-center justify-center py-16"}>
        {children}
      </div>
    </main>
  );
}
