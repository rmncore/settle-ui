"use client";

import { Button } from "@/components/button";
import { Magnetic } from "@/components/magnetic-button";

export function MagneticButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p className="max-w-xs text-sm text-su-muted">Move the pointer near the buttons; they lean toward it.</p>
      <div className="flex gap-4">
        <Magnetic>
          <Button variant="primary">Start free trial</Button>
        </Magnetic>
        <Magnetic>
          <Button variant="secondary">Talk to sales</Button>
        </Magnetic>
      </div>
    </div>
  );
}
