"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Stepper } from "@/components/stepper";

const STEPS = ["Bag", "Shipping", "Payment", "Review"];

export function StepperDemo() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-10">
      <Stepper aria-label="Checkout progress" steps={STEPS} current={step} onStepClick={setStep} />
      <div className="flex gap-3">
        <Button variant="secondary" size="sm" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
          Back
        </Button>
        <Button variant="primary" size="sm" disabled={step === STEPS.length} onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}>
          {step >= STEPS.length - 1 ? "Place order" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
