"use client";

import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import type { RegistryEntry } from "@/registry";

export interface CatalogueGroup {
  id: string;
  name: string;
  blurb: string;
  entries: readonly RegistryEntry[];
}

const ALL = "all";
const PARAM = "category";
// The query string only changes through `choose`, which also sets state, so nothing to subscribe to.
const subscribeNever = () => () => {};

/**
 * The full component index: a category filter (a native radio group, so arrow keys move
 * between categories) above a dense, text-only list. No live previews are mounted here;
 * each row links to the component's own demo page.
 */
export function Catalogue({ groups }: { groups: readonly CatalogueGroup[] }) {
  // Deep links (`/components?category=text`). The server snapshot is null, so hydration
  // matches the full-list (no-JS) render, then the URL's category applies.
  const fromUrl = useSyncExternalStore(
    subscribeNever,
    () => new URLSearchParams(window.location.search).get(PARAM),
    () => null,
  );
  const [chosen, setChosen] = useState<string | null>(null);
  const filter = chosen ?? (fromUrl && groups.some((group) => group.id === fromUrl) ? fromUrl : ALL);
  const name = useId();
  const total = groups.reduce((sum, group) => sum + group.entries.length, 0);

  function choose(id: string) {
    setChosen(id);
    const url = new URL(window.location.href);
    if (id === ALL) url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, id);
    window.history.replaceState(window.history.state, "", url);
  }

  const visible = filter === ALL ? groups : groups.filter((group) => group.id === filter);
  const count = visible.reduce((sum, group) => sum + group.entries.length, 0);
  const options = [{ id: ALL, name: "All", count: total }].concat(
    groups.map((group) => ({ id: group.id, name: group.name, count: group.entries.length })),
  );

  return (
    <>
      <div className="sticky top-17 z-30 -mx-6 border-b border-su-border bg-su-bg/90 px-6 py-2.5 backdrop-blur-[20px] backdrop-saturate-[1.4]">
        <fieldset>
          <legend className="sr-only">Filter by category</legend>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
            {options.map((option) => {
              const checked = option.id === filter;
              return (
                <label key={option.id} className="relative shrink-0">
                  <input
                    type="radio"
                    name={name}
                    value={option.id}
                    checked={checked}
                    onChange={() => choose(option.id)}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      "inline-flex min-h-11 cursor-pointer select-none items-center gap-1.5 rounded-full px-3.5 text-sm outline-none",
                      "transition-colors duration-(--su-dur-fast) ease-su-standard",
                      "peer-focus-visible:ring-2 peer-focus-visible:ring-su-accent",
                      checked
                        ? "bg-su-fg text-su-bg"
                        : "text-su-muted hover:bg-su-border hover:text-su-fg",
                    )}
                  >
                    {option.name}
                    <span className={cn("text-xs tabular-nums", checked ? "opacity-70" : "text-su-muted")}>
                      {option.count}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <p role="status" className="sr-only">
        {count} {count === 1 ? "component" : "components"}
      </p>

      <div className="mt-14 flex flex-col gap-20">
        {visible.map((group) => (
          <section key={group.id} aria-labelledby={`${name}-${group.id}`} data-category={group.id}>
            <header className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-su-border pb-4">
              <h2 id={`${name}-${group.id}`} className="text-2xl font-semibold tracking-[-0.02em]">
                {group.name}
                <span className="ms-2 text-base font-normal tabular-nums text-su-muted">
                  {group.entries.length}
                </span>
              </h2>
              <p className="text-sm text-su-muted">{group.blurb}</p>
            </header>
            <ul className="grid gap-x-8 md:grid-cols-2">
              {group.entries.map((entry) => (
                <li key={entry.slug} className="border-b border-su-border">
                  <Link
                    href={`/components/${entry.slug}`}
                    className={cn(
                      "group -mx-3 flex min-h-11 items-start gap-4 rounded-su-md px-3 py-4 outline-none",
                      "transition-colors duration-(--su-dur-fast) ease-su-standard",
                      "hover:bg-su-surface focus-visible:ring-2 focus-visible:ring-su-accent",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-medium tracking-[-0.01em]">{entry.name}</span>
                        <span className="shrink-0 text-xs text-su-muted">{group.name}</span>
                      </span>
                      <span className="mt-1 block text-sm text-pretty text-su-muted">{entry.description}</span>
                    </span>
                    <span
                      aria-hidden
                      className="mt-0.5 text-su-muted transition-colors duration-(--su-dur-fast) ease-su-standard group-hover:text-su-fg"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
