"use client";

import { motion } from "motion/react";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { useControllableState } from "@/lib/use-controllable-state";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, opacity, stagger } from "@/lib/motion/tokens";

export type TraceStatus = "healthy" | "degraded" | "down";

export interface TraceNode {
  /** Unique id. */
  id: string;
  /** Service or package name. */
  label: string;
  /** One short fact, e.g. "p95 84 ms". */
  detail?: string;
  /** Health. Default "healthy". */
  status?: TraceStatus;
  /** Ids this node calls or imports. */
  dependsOn?: readonly string[];
}

export interface DependencyTraceProps
  extends Omit<ComponentPropsWithoutRef<"section">, "defaultValue" | "onChange" | "children"> {
  /** The graph. Nodes nobody depends on sit in the first column; each dependency one column further. */
  nodes: readonly TraceNode[];
  /** Pinned node (controlled); `null` for none. */
  value?: string | null;
  /** Initially pinned node when uncontrolled. */
  defaultValue?: string | null;
  /** Called when the pinned node changes. */
  onValueChange?: (id: string | null) => void;
  /** Accessible name. Default "Dependencies". */
  label?: string;
}

interface Edge {
  from: string;
  to: string;
}

/** Column = longest chain of dependents above a node, so every edge points forward. */
function layoutColumns(nodes: readonly TraceNode[]) {
  const depth = new Map(nodes.map((n) => [n.id, 0]));
  for (let pass = 0; pass < nodes.length; pass++) {
    let changed = false;
    for (const n of nodes) {
      for (const dep of n.dependsOn ?? []) {
        const next = (depth.get(n.id) ?? 0) + 1;
        if (depth.has(dep) && (depth.get(dep) ?? 0) < next) {
          depth.set(dep, next);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  const columns: TraceNode[][] = [];
  for (const n of nodes) (columns[depth.get(n.id) ?? 0] ??= []).push(n);
  return columns.filter(Boolean);
}

function walk(start: string, next: (id: string) => readonly string[]) {
  const seen = new Set<string>();
  const stack = [...next(start)];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id) || id === start) continue;
    seen.add(id);
    stack.push(...next(id));
  }
  return seen;
}

const STATUS_LABEL: Record<TraceStatus, string> = { healthy: "Healthy", degraded: "Degraded", down: "Down" };

/**
 * A service dependency map. Point at (or focus) a node and everything it
 * relies on, and everything that relies on it, stays lit while the rest steps
 * back; the edges along that path draw themselves in. Click to pin a trace.
 */
export function DependencyTrace({
  nodes,
  value,
  defaultValue = null,
  onValueChange,
  label = "Dependencies",
  className,
  ...rest
}: DependencyTraceProps) {
  const { reduced } = useMotionPreference();
  const [pinned, setPinned] = useControllableState<string | null>({ value, defaultValue, onChange: onValueChange });
  const [preview, setPreview] = useState<string | null>(null);
  const active = preview ?? pinned;
  const containerRef = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const [points, setPoints] = useState<ReadonlyMap<string, { l: number; r: number; y: number }>>(new Map());
  const [focusId, setFocusId] = useState<string | null>(null);
  const summaryId = useId();

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const columns = useMemo(() => layoutColumns(nodes), [nodes]);
  const edges = useMemo<Edge[]>(
    () => nodes.flatMap((n) => (n.dependsOn ?? []).filter((d) => byId.has(d)).map((d) => ({ from: n.id, to: d }))),
    [nodes, byId],
  );
  const dependents = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const e of edges) (m.get(e.to) ?? m.set(e.to, []).get(e.to)!).push(e.from);
    return m;
  }, [edges]);

  const trace = useMemo(() => {
    if (!active || !byId.has(active)) return null;
    const down = walk(active, (id) => (byId.get(id)?.dependsOn ?? []).filter((d) => byId.has(d)));
    const up = walk(active, (id) => dependents.get(id) ?? []);
    return { down, up, all: new Set([active, ...down, ...up]), upSet: new Set([active, ...up]), downSet: new Set([active, ...down]) };
  }, [active, byId, dependents]);

  // Measure node edges relative to the container: on mount and resize only, never per frame.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const measure = () => {
      const base = container.getBoundingClientRect();
      const next = new Map<string, { l: number; r: number; y: number }>();
      for (const [id, el] of buttons.current) {
        const r = el.getBoundingClientRect();
        next.set(id, { l: r.left - base.left, r: r.right - base.left, y: r.top - base.top + r.height / 2 });
      }
      setPoints(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    return () => ro.disconnect();
  }, [nodes]);

  const path = (e: Edge) => {
    const a = points.get(e.from);
    const b = points.get(e.to);
    if (!a || !b) return null;
    const x1 = a.r;
    const x2 = b.l;
    const mid = (x1 + x2) / 2;
    return `M ${x1} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${x2} ${b.y}`;
  };

  // Lit edges run along the trace: up the chain of dependents, or down the chain of dependencies.
  const edgeLit = (e: Edge) =>
    !!trace && ((trace.upSet.has(e.from) && trace.upSet.has(e.to)) || (trace.downSet.has(e.from) && trace.downSet.has(e.to)));
  const columnOf = useMemo(() => new Map(columns.flatMap((col, c) => col.map((n) => [n.id, c] as const))), [columns]);
  // Edges draw outward from the active node, one column step at a time.
  const drawDelay = (e: Edge) => {
    const origin = active ? (columnOf.get(active) ?? 0) : 0;
    const steps = Math.min(Math.abs((columnOf.get(e.from) ?? 0) - origin), Math.abs((columnOf.get(e.to) ?? 0) - origin));
    return Math.min(stagger.cap, steps * stagger.loose * 2);
  };

  const tabTarget = focusId ?? pinned ?? nodes[0]?.id;

  const onKeyDown = (e: KeyboardEvent, col: number, row: number) => {
    const move = (c: number, r: number) => {
      const column = columns[c];
      if (!column) return;
      const target = column[Math.min(r, column.length - 1)];
      if (target) {
        e.preventDefault();
        buttons.current.get(target.id)?.focus();
      }
    };
    if (e.key === "ArrowDown") move(col, row + 1);
    else if (e.key === "ArrowUp") move(col, Math.max(0, row - 1));
    else if (e.key === "ArrowRight") move(col + 1, row);
    else if (e.key === "ArrowLeft") move(col - 1, row);
    else if (e.key === "Escape" && pinned) {
      e.preventDefault();
      setPinned(null);
    }
  };

  const activeNode = active ? byId.get(active) : undefined;

  return (
    <section aria-label={label} className={cn("w-full", className)} {...rest}>
      <div ref={containerRef} className="relative overflow-x-auto">
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
          {edges.map((e) => {
            const d = path(e);
            if (!d) return null;
            const lit = edgeLit(e);
            return (
              <g key={`${e.from}-${e.to}`}>
                <path
                  d={d}
                  fill="none"
                  className="stroke-su-border transition-opacity duration-(--su-dur-base) ease-su-standard"
                  strokeWidth={1.25}
                  style={{ opacity: trace && !lit ? opacity.subdued : 1 }}
                />
                {lit && (
                  <motion.path
                    key={active}
                    d={d}
                    fill="none"
                    data-trace-edge=""
                    className="stroke-su-accent"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    initial={reduced ? { opacity: 0 } : { pathLength: 0, opacity: 1 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      duration: reduced ? dur.fast : dur.slow,
                      ease: ease.out,
                      delay: reduced ? 0 : drawDelay(e),
                    }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        <div className="relative flex w-max min-w-full justify-between gap-9 p-1">
          {columns.map((column, c) => (
            <ul key={c} className="flex flex-col justify-center gap-3">
              {column.map((node, r) => {
                const status = node.status ?? "healthy";
                const inTrace = !trace || trace.all.has(node.id);
                const isActive = node.id === active;
                return (
                  <li key={node.id}>
                    <button
                      ref={(el) => {
                        if (el) buttons.current.set(node.id, el);
                        else buttons.current.delete(node.id);
                      }}
                      type="button"
                      tabIndex={node.id === tabTarget ? 0 : -1}
                      aria-pressed={pinned === node.id}
                      aria-describedby={isActive ? summaryId : undefined}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setPreview(node.id)}
                      onPointerLeave={() => setPreview(null)}
                      onFocus={() => {
                        setFocusId(node.id);
                        setPreview(node.id);
                      }}
                      onBlur={() => setPreview(null)}
                      onClick={() => setPinned(pinned === node.id ? null : node.id)}
                      onKeyDown={(e) => onKeyDown(e, c, r)}
                      data-trace-node={node.id}
                      data-in-trace={inTrace || undefined}
                      className={cn(
                        "flex min-h-11 w-40 cursor-pointer items-center gap-2.5 rounded-su-md border bg-su-surface px-3 py-2 text-start outline-none",
                        "transition-[opacity,border-color,box-shadow] duration-(--su-dur-base) ease-su-standard focus-visible:ring-2 focus-visible:ring-su-accent",
                        isActive ? "border-su-accent/60 shadow-su-md" : "border-su-border shadow-su-sm",
                      )}
                      style={{ opacity: inTrace ? 1 : opacity.subdued }}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          status === "healthy" && "bg-su-muted/50",
                          status === "degraded" && "bg-su-accent",
                          status === "down" && "bg-su-fg ring-2 ring-su-accent/50",
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-[13px] font-medium">{node.label}</span>
                        <span className="block truncate text-xs text-su-muted">
                          {status !== "healthy" ? STATUS_LABEL[status] : (node.detail ?? STATUS_LABEL[status])}
                          {status !== "healthy" && node.detail ? ` · ${node.detail}` : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>

      <p id={summaryId} aria-live="polite" className="mt-6 min-h-6 text-center text-sm text-su-muted">
        {activeNode && trace ? (
          <>
            <span className="font-mono font-medium text-su-fg">{activeNode.label}</span> relies on {count(trace.down.size, "service")}
            {" · "}
            {count(trace.up.size, "service")} {trace.up.size === 1 ? "relies" : "rely"} on it
          </>
        ) : (
          "Point at a service to trace what it relies on and what relies on it."
        )}
      </p>
    </section>
  );
}

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

