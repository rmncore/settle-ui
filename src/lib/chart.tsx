"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";

/** Rounds `max` up to a "nice" axis ceiling (1, 2, 2.5, 5 × 10ⁿ). */
export function niceMax(max: number): number {
  if (max <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(max));
  const n = max / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

/** `count + 1` evenly spaced ticks from 0 to `max`. */
export function ticks(max: number, count = 4): number[] {
  return Array.from({ length: count + 1 }, (_, i) => (max / count) * i);
}

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
/** Short axis labels: 1.2K, 3.4M. */
export const formatCompact = (n: number) => compact.format(n);

/**
 * A neutral series palette from the theme: the accent first, then the
 * foreground at falling strengths. Pair colour with position or labels;
 * never rely on colour alone.
 */
export function seriesColor(i: number): string {
  if (i === 0) return "var(--su-accent)";
  const mix = [72, 48, 30, 18][(i - 1) % 4];
  return `color-mix(in oklch, var(--su-fg) ${mix}%, var(--su-bg))`;
}

/**
 * The "active point" of a chart, driven by pointer and keyboard alike.
 * Spread `bind` on a focusable element; `index` is null when nothing is active.
 * Arrow keys move by `step` (Left/Right) and `rowStep` (Up/Down); Home/End jump.
 */
export function useChartCursor(count: number, { step = 1, rowStep = 0 }: { step?: number; rowStep?: number } = {}) {
  const [index, setIndex] = useState<number | null>(null);
  const clamp = (i: number) => Math.max(0, Math.min(count - 1, i));

  const bind = {
    tabIndex: 0,
    onKeyDown: (e: KeyboardEvent) => {
      const at = index ?? -1;
      const map: Record<string, number> = {
        ArrowRight: at < 0 ? 0 : at + step,
        ArrowLeft: at < 0 ? 0 : at - step,
        Home: 0,
        End: count - 1,
      };
      if (rowStep) {
        map.ArrowDown = at < 0 ? 0 : at + rowStep;
        map.ArrowUp = at < 0 ? 0 : at - rowStep;
      }
      const next = map[e.key];
      if (next === undefined) {
        if (e.key === "Escape") setIndex(null);
        return;
      }
      e.preventDefault();
      setIndex(clamp(next));
    },
    onBlur: () => setIndex(null),
    onPointerLeave: () => setIndex(null),
  };

  /** Maps a pointer x (0–1 across the plot) to the nearest of `count` evenly spaced points. */
  const fromPointer = (e: PointerEvent<Element>, plot: Element | null, slots = count) => {
    if (!plot) return;
    const r = plot.getBoundingClientRect();
    const t = (e.clientX - r.left) / r.width;
    setIndex(clamp(Math.floor(Math.max(0, Math.min(0.9999, t)) * slots)));
  };

  return { index, setIndex, bind, fromPointer };
}

/** A visually hidden table with the chart's numbers, for screen readers and copy-paste. */
export function SrTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: (string | number)[][] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((v, j) => (j === 0 ? <th key={j} scope="row">{v}</th> : <td key={j}>{v}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
