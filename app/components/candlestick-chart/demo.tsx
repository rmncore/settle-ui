"use client";

import { CandlestickChart } from "@/components/candlestick-chart";

/** 24 sessions of a deterministic price series. */
const DATA = Array.from({ length: 24 }, (_, i) => {
  const open = 182 + 9 * Math.sin(i / 3.2) + i * 0.6;
  const close = open + 3.4 * Math.sin(i * 1.7);
  const high = Math.max(open, close) + 1.2 + ((i * 13) % 5) * 0.4;
  const low = Math.min(open, close) - 1 - ((i * 7) % 4) * 0.5;
  const r = (v: number) => Math.round(v * 100) / 100;
  return { label: `Nov ${i + 1}`, open: r(open), high: r(high), low: r(low), close: r(close) };
});

export function CandlestickChartDemo() {
  return (
    <div className="w-full max-w-2xl">
      <p className="mb-1 text-sm font-medium">NWND · Northwind Inc.</p>
      <CandlestickChart title="Northwind daily prices, November" data={DATA} />
    </div>
  );
}
