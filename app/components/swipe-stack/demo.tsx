"use client";

import { DemoImage } from "../demo-image";

import { SwipeStack } from "@/components/swipe-stack";

const PRODUCTS = [
  { id: "pendants", name: "Fjord Lamp", detail: "Spun brass, warm dimmable LED", price: 189 },
  { id: "chair", name: "Alder Chair", detail: "Tufted upholstery, carved legs", price: 420 },
  { id: "sofa", name: "Linen Sofa", detail: "Textured weave, tapered legs", price: 640 },
  { id: "blossom", name: "Clay Vase", detail: "White ceramic, satin glaze", price: 74 },
  { id: "room", name: "Harbour Print Set", detail: "Framed monochrome prints", price: 129 },
];

const price = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function SwipeStackDemo() {
  return (
    <SwipeStack
      aria-label="New arrivals"
      className="w-[min(20rem,calc(100vw-3rem))]"
      items={PRODUCTS}
      getKey={(p) => p.id}
      getLabel={(p) => p.name}
      labels={{ left: "Pass", right: "Save", empty: "You’ve seen every new arrival." }}
      renderCard={(p) => (
        <div className="flex h-full flex-col">
          <div className="min-h-0 flex-1">
            <DemoImage name={p.id} />
          </div>
          <div className="p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-lg font-semibold tracking-tight">{p.name}</h3>
              <span className="text-sm tabular-nums text-su-muted">{price.format(p.price)}</span>
            </div>
            <p className="mt-1 text-sm text-su-muted">{p.detail}</p>
          </div>
        </div>
      )}
    />
  );
}
