"use client";

import { motion } from "motion/react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { Checkbox } from "@/components/checkbox";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { spring } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";

export interface Column<T> {
  key: string;
  header: string;
  /** Cell content. Default: `String(row[key])`. */
  cell?: (row: T) => ReactNode;
  /** Value used for sorting. Default: `row[key]`. Omit `sortable` to disable sorting. */
  sortValue?: (row: T) => string | number;
  sortable?: boolean;
  align?: "start" | "end";
}

export type SortState = { key: string; dir: "asc" | "desc" } | null;

export interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  /** Names a row for its selection checkbox ("Select …"). Default: the row id. */
  rowLabel?: (row: T) => string;
  /** Table name (caption). */
  caption: string;
  /** Text searched by the filter box. Omit to hide the filter. */
  searchText?: (row: T) => string;
  /** Adds a selection column. */
  selectable?: boolean;
  /** Selected row ids (controlled). */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Content shown when no rows match. */
  empty?: ReactNode;
  className?: string;
}

/** Rows glide to their new place when sorting or filtering, up to this many. Larger tables just update. */
const LAYOUT_LIMIT = 60;
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export function sortRows<T>(rows: T[], columns: Column<T>[], sort: SortState): T[] {
  if (!sort) return rows;
  const col = columns.find((c) => c.key === sort.key);
  if (!col) return rows;
  const val = col.sortValue ?? ((r: T) => (r as Record<string, unknown>)[col.key] as string | number);
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = val(a);
    const y = val(b);
    return sign * (typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y)));
  });
}

/**
 * A table you can sort, filter and select from. Rows glide to their new
 * positions instead of jumping, so you can follow a row you were looking at.
 */
export function DataTable<T>({
  rows,
  columns,
  getRowId,
  rowLabel = getRowId,
  caption,
  searchText,
  selectable,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  empty = "No matching rows",
  className,
}: DataTableProps<T>) {
  const { reduced } = useMotionPreference();
  const [sort, setSort] = useState<SortState>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useControllableState({ value: selectedProp, defaultValue: defaultSelected, onChange: onSelectedChange });
  const id = useId();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q && searchText ? rows.filter((r) => searchText(r).toLowerCase().includes(q)) : rows;
    return sortRows(filtered, columns, sort);
  }, [rows, columns, sort, query, searchText]);

  const visibleIds = visible.map(getRowId);
  const picked = visibleIds.filter((v) => selected.includes(v)).length;
  const all = visible.length > 0 && picked === visible.length;
  const animateLayout = !reduced && visible.length <= LAYOUT_LIMIT;

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null));

  return (
    <div className={cn("w-full", className)}>
      {(searchText || selectable) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {searchText ? (
            <input
              type="search"
              aria-label={`Filter ${caption}`}
              aria-controls={`${id}-table`}
              placeholder="Filter…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 w-56 rounded-full border border-su-border bg-su-surface px-4 text-sm outline-none placeholder:text-su-muted focus-visible:ring-2 focus-visible:ring-su-accent"
            />
          ) : (
            <span />
          )}
          <p role="status" className="text-xs text-su-muted tabular-nums">
            {selectable && selected.length ? `${selected.length} selected · ` : ""}
            {visible.length} of {rows.length}
          </p>
        </div>
      )}
      <div className="overflow-x-auto rounded-su-lg border border-su-border">
        <table id={`${id}-table`} className="w-full border-collapse text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-su-surface">
            <tr className="border-b border-su-border">
              {selectable && (
                <th scope="col" className="w-12 ps-4">
                  <Checkbox
                    aria-label="Select all rows"
                    checked={all ? true : picked ? "indeterminate" : false}
                    onCheckedChange={(on) => setSelected(on ? [...new Set([...selected, ...visibleIds])] : selected.filter((s) => !visibleIds.includes(s)))}
                  />
                </th>
              )}
              {columns.map((c) => {
                const dir = sort?.key === c.key ? sort.dir : null;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : c.sortable ? "none" : undefined}
                    className={cn("h-11 px-4 font-medium text-su-muted", c.align === "end" ? "text-end" : "text-start")}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(c.key)}
                        className={cn(
                          "-mx-2 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-su-sm px-2 outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent",
                          dir && "text-su-fg",
                          c.align === "end" && "flex-row-reverse",
                        )}
                      >
                        {c.header}
                        <motion.svg
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden
                          className={cn("size-3", !dir && "opacity-30")}
                          initial={false}
                          animate={{ rotate: dir === "desc" ? 180 : 0 }}
                          transition={reduced ? { duration: 0 } : spring.snappy}
                        >
                          <path d="M8 12V4M4.5 7.5 8 4l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </motion.svg>
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const rid = getRowId(row);
              const on = selected.includes(rid);
              return (
                <motion.tr
                  key={rid}
                  layout={animateLayout ? "position" : false}
                  transition={spring.layout}
                  data-row={rid}
                  aria-selected={selectable ? on : undefined}
                  className={cn("border-b border-su-border last:border-0", on && "bg-su-accent/6")}
                >
                  {selectable && (
                    <td className="ps-4">
                      <Checkbox
                        aria-label={`Select ${rowLabel(row)}`}
                        checked={on}
                        onCheckedChange={(v) => setSelected(v ? [...selected, rid] : selected.filter((s) => s !== rid))}
                      />
                    </td>
                  )}
                  {columns.map((c, i) => {
                    const content = c.cell ? c.cell(row) : String((row as Record<string, unknown>)[c.key] ?? "");
                    const align = c.align === "end" ? "text-end tabular-nums" : "text-start";
                    return i === 0 ? (
                      <th key={c.key} scope="row" className={cn("h-12 px-4 font-medium", align)}>
                        {content}
                      </th>
                    ) : (
                      <td key={c.key} className={cn("h-12 px-4 text-su-muted", align)}>
                        {content}
                      </td>
                    );
                  })}
                </motion.tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-4 py-10 text-center text-su-muted">
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
