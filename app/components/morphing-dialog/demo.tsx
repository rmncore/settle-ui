"use client";

import { DemoImage } from "../demo-image";

import { MorphingDialog } from "@/components/morphing-dialog";

const ITEMS = [
  {
    title: "Field Notes",
    price: "$24",
    image: "notebook",
    body: "A 64-page pocket notebook with a lined interior and a flexible cover. Fits a back pocket, survives a season.",
  },
  {
    title: "Desk Lamp",
    price: "$189",
    image: "lamp",
    body: "A weighted aluminium base, a single hinge and a warm 2700K light that dims smoothly to 5%. Ships with a braided cable.",
  },
];

export function MorphingDialogDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {ITEMS.map((i) => (
        <MorphingDialog
          key={i.title}
          title={i.title}
          className="w-56"
          media={<div className="h-36 w-full"><DemoImage name={i.image} /></div>}
          card={
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-medium">{i.title}</span>
              <span className="text-sm text-su-muted tabular-nums">{i.price}</span>
            </div>
          }
        >
          {i.body}
        </MorphingDialog>
      ))}
    </div>
  );
}
