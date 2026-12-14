"use client";

import { Accordion } from "@/components/accordion";
import { cn } from "@/lib/cn";

const FAQ = [
  ["delivery", "When will my order arrive?", "Most orders arrive in two to four working days. You'll get a tracking link the moment it ships."],
  ["returns", "Can I return it if it isn't right?", "Yes. Return anything within 14 days of delivery, free, in its original packaging."],
  ["trade-in", "How does trade-in work?", "Tell us about your current device and we'll give you an estimate. Send it in with the prepaid kit and the credit lands within a week."],
  ["warranty", "What does the warranty cover?", "One year of hardware coverage and 90 days of support, extendable with AppleCare+."],
] as const;

export function AccordionDemo({ compact = false }: { compact?: boolean }) {
  const items = compact ? FAQ.slice(0, 3) : FAQ;
  return (
    <Accordion.Root defaultValue={["delivery"]} className={cn("w-full", compact ? "max-w-sm" : "max-w-xl")}>
      {items.map(([value, q, a]) => (
        <Accordion.Item key={value} value={value}>
          <Accordion.Trigger>{q}</Accordion.Trigger>
          <Accordion.Content className="text-sm leading-relaxed">{a}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
