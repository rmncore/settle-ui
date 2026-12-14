"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { activity, dur, ease, exitDur, scale, spring, stagger } from "@/lib/motion/tokens";

export interface LedgerEntry {
  /** Unique id. */
  id: string;
  /** What was deleted, e.g. "Q3 forecast.xlsx". */
  name: string;
  /** What kind of thing it is, e.g. "Spreadsheet". */
  kind?: string;
  /** Who deleted it. */
  deletedBy?: string;
  /** When, e.g. "2 days ago". */
  deletedAt: string;
  /** Whole days until it is deleted for good. */
  daysLeft: number;
}

export interface RecoveryLedgerProps extends Omit<ComponentPropsWithoutRef<"section">, "children" | "title"> {
  /** Entries in the bin (controlled). Remove an entry to animate it out. */
  entries: readonly LedgerEntry[];
  /** Restore one entry. */
  onRestore: (id: string) => void;
  /** Delete one entry for good. Without it there is no delete button. */
  onPurge?: (id: string) => void;
  /** Restore everything. Without it there is no "Restore all". */
  onRestoreAll?: () => void;
  /** Days items are kept. Sets the scale of each retention bar. Default 30. */
  retentionDays?: number;
  /** Days left at which the countdown turns to the accent. Default 3. */
  urgentDays?: number;
  /** Heading. Default "Recently deleted". */
  title?: ReactNode;
}

type Leaving = "restore" | "purge";

/**
 * A recycle bin that shows what is left of each item's grace period.
 * Restored rows slide back toward where they came from; purged rows simply
 * fade; deleting for good always takes a second, deliberate press.
 */
export function RecoveryLedger({
  entries,
  onRestore,
  onPurge,
  onRestoreAll,
  retentionDays = 30,
  urgentDays = 3,
  title = "Recently deleted",
  className,
  ...rest
}: RecoveryLedgerProps) {
  const { reduced } = useMotionPreference();
  const titleId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const focusNext = useRef<string | null | undefined>(undefined);
  const [leaving, setLeaving] = useState<ReadonlyMap<string, Leaving>>(new Map());
  const [confirming, setConfirming] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  // Read at exit time (client only): restored rows travel toward the start edge.
  const isRtl = () => !!listRef.current && getComputedStyle(listRef.current).direction === "rtl";
  const exitStep = entries.length > 1 ? Math.min(stagger.base, stagger.cap / (entries.length - 1)) : 0;

  useEffect(() => {
    if (focusNext.current === undefined) return;
    const target = focusNext.current ? buttons.current.get(focusNext.current) : null;
    (target ?? listRef.current)?.focus();
    focusNext.current = undefined;
  }, [entries]);

  const remove = (entry: LedgerEntry, kind: Leaving) => {
    const remaining = entries.filter((e) => !leaving.has(e.id));
    const i = remaining.findIndex((e) => e.id === entry.id);
    focusNext.current = (remaining[i + 1] ?? remaining[i - 1])?.id ?? null;
    setLeaving((m) => new Map(m).set(entry.id, kind));
    setConfirming(null);
    if (kind === "restore") {
      setAnnouncement(`Restored ${entry.name}`);
      onRestore(entry.id);
    } else {
      setAnnouncement(`Deleted ${entry.name} for good`);
      onPurge?.(entry.id);
    }
  };

  const restoreAll = () => {
    focusNext.current = null;
    setLeaving(new Map(entries.map((e) => [e.id, "restore" as const])));
    setAnnouncement(`Restored ${entries.length} ${entries.length === 1 ? "item" : "items"}`);
    onRestoreAll?.();
  };

  return (
    <section
      aria-labelledby={titleId}
      className={cn("w-full rounded-su-xl border border-su-border bg-su-surface p-2 shadow-su-sm", className)}
      {...rest}
    >
      <header className="flex items-center justify-between gap-4 px-3 pt-2 pb-3">
        <div>
          <h3 id={titleId} className="text-sm font-semibold tracking-tight">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-su-muted">Items are deleted for good after {retentionDays} days.</p>
        </div>
        {entries.length > 1 && onRestoreAll && (
          <button type="button" onClick={restoreAll} className={quiet}>
            Restore all
          </button>
        )}
      </header>

      <ul ref={listRef} tabIndex={-1} className="flex flex-col outline-none">
        <AnimatePresence initial={false} mode="popLayout" custom={leaving}>
          {entries.map((entry, i) => {
            const urgent = entry.daysLeft <= urgentDays;
            const ratio = Math.min(1, Math.max(0, entry.daysLeft / retentionDays));
            const isConfirming = confirming === entry.id;
            return (
              <motion.li
                key={entry.id}
                custom={leaving}
                layout={reduced ? false : "position"}
                transition={spring.layout}
                variants={{
                  exit: (m: ReadonlyMap<string, Leaving>) => {
                    const how = m.get(entry.id) ?? "purge";
                    const delay = m.size > 1 ? (entries.length - 1 - i) * exitStep : 0;
                    const base = { duration: exitDur(dur.base), ease: ease.out, delay };
                    if (reduced) return { opacity: 0, transition: { duration: dur.fast, delay } };
                    return how === "restore"
                      ? { opacity: 0, x: activity.restoreSlide * (isRtl() ? 1 : -1), transition: base }
                      : { opacity: 0, scale: scale.enter, transition: base };
                  },
                }}
                exit="exit"
                data-ledger-entry=""
                className="px-3 py-3 [&+&]:border-t [&+&]:border-su-border"
              >
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{entry.name}</p>
                    <p className="mt-0.5 truncate text-xs text-su-muted">
                      {[entry.kind, entry.deletedBy && `Deleted by ${entry.deletedBy}`, entry.deletedAt].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <button
                    ref={(el) => {
                      if (el) buttons.current.set(entry.id, el);
                      else buttons.current.delete(entry.id);
                    }}
                    type="button"
                    aria-label={`Restore ${entry.name}`}
                    disabled={leaving.has(entry.id)}
                    onClick={() => remove(entry, "restore")}
                    className={quiet}
                  >
                    Restore
                  </button>
                  {onPurge && (
                    <button
                      type="button"
                      aria-label={isConfirming ? `Confirm: delete ${entry.name} for good` : `Delete ${entry.name} for good`}
                      disabled={leaving.has(entry.id)}
                      onClick={() => (isConfirming ? remove(entry, "purge") : setConfirming(entry.id))}
                      onBlur={() => isConfirming && setConfirming(null)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape" && isConfirming) {
                          e.stopPropagation();
                          setConfirming(null);
                        }
                      }}
                      className={cn(quiet, "relative overflow-hidden", isConfirming && "bg-su-fg text-su-bg hover:bg-su-fg hover:text-su-bg")}
                    >
                      <AnimatePresence initial={false} mode="popLayout">
                        <motion.span
                          key={isConfirming ? "confirm" : "delete"}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1, transition: { duration: dur.fast, ease: ease.out } }}
                          exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                          className="whitespace-nowrap"
                        >
                          {isConfirming ? "Delete forever?" : "Delete"}
                        </motion.span>
                      </AnimatePresence>
                    </button>
                  )}
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <span aria-hidden className="relative h-1 flex-1 overflow-hidden rounded-full bg-su-border">
                    <span
                      data-ledger-bar=""
                      className={cn("absolute inset-0 origin-left rounded-full rtl:origin-right", urgent ? "bg-su-accent" : "bg-su-muted/50")}
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                  </span>
                  <span className={cn("shrink-0 text-xs tabular-nums", urgent ? "font-medium text-su-accent" : "text-su-muted")}>
                    {entry.daysLeft <= 0 ? "Deletes today" : `${entry.daysLeft} ${entry.daysLeft === 1 ? "day" : "days"} left`}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {entries.length === 0 && <p className="px-3 pt-1 pb-3 text-sm text-su-muted">Nothing here. Deleted items appear for {retentionDays} days.</p>}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}

const quiet = cn(
  "inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full px-3 text-xs font-medium text-su-muted outline-none",
  "transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-bg hover:text-su-fg",
  "focus-visible:ring-2 focus-visible:ring-su-accent disabled:opacity-40",
);
