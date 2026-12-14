import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A live preview on a quiet hairline surface, labelled with the component name and a
 * link to its full demo.
 */
export function WindowFrame({
  href,
  name,
  children,
  className,
  stageClassName,
}: {
  /** Ignored. Kept so existing callers still type-check; the frame shows `name`. */
  file?: string;
  /** Full demo page. */
  href: string;
  /** Component name, shown in the frame and used for the link's accessible text. */
  name: string;
  children: ReactNode;
  className?: string;
  stageClassName?: string;
}) {
  return (
    <article
      aria-label={name}
      className={cn(
        "group flex flex-col overflow-hidden rounded-su-xl border border-su-border bg-su-surface/40",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3 px-5 pt-4">
        <p className="text-sm font-medium tracking-[-0.01em]">{name}</p>
        <Link
          href={href}
          className="-me-2.5 inline-flex min-h-11 items-center gap-1 rounded-full px-2.5 text-sm text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          Open<span className="sr-only"> {name} demo</span>
          <span aria-hidden>→</span>
        </Link>
      </header>
      <div className={cn("relative flex flex-1 items-center justify-center overflow-hidden p-8", stageClassName)}>
        {children}
      </div>
    </article>
  );
}
