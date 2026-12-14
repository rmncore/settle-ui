"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { registry } from "@/registry";

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const matches = registry.filter(item =>
    (item.name + " " + item.category).toLowerCase().includes(query.trim().toLowerCase())
  );
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      // A component on the page (e.g. the command menu demo) already claimed the shortcut.
      if (event.defaultPrevented) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        dialog.current?.showModal();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <button
        className="ml-auto inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-border hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        aria-label="Search components"
        onClick={() => dialog.current?.showModal()}
      >
        <svg width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden>
          <circle cx="8" cy="8" r="6"/><path d="m12.5 12.5 5 5"/>
        </svg>
        <span className="hidden md:inline">Search</span>
        <kbd className="hidden rounded-su-sm border border-su-border px-1.5 font-sans text-[11px] md:inline">Ctrl K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="su-search mx-auto mt-[15dvh] w-[min(490px,94vw)] rounded-su-lg border border-su-border bg-su-surface text-su-fg shadow-su-md"
        aria-label="Find a component"
        onClose={() => setQuery("")}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="flex border-b border-su-border p-4">
          <input autoFocus className="min-w-0 flex-1 outline-none" placeholder="Search components" aria-label="Search components"
            value={query} onChange={event => setQuery(event.target.value)}
            onKeyDown={event => { if (event.key === "Enter") dialog.current?.querySelector("a")?.click(); }} />
          <button className="cursor-pointer text-sm text-su-muted" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <div key={query} className="max-h-[55dvh] overflow-auto p-2">
          {matches.map(item => <Link key={item.slug} href={"/components/" + item.slug} prefetch={false}
            className="flex justify-between rounded-su-sm p-3 text-sm hover:bg-su-border focus:bg-su-border"
            onClick={() => dialog.current?.close()}>{item.name}<span className="text-su-muted">{item.category}</span></Link>)}
          {!matches.length && <p className="p-3">No matching components.</p>}
        </div>
      </dialog>
    </>
  );
}
