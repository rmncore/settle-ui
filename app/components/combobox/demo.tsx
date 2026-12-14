"use client";

import { useId } from "react";
import { Combobox } from "@/components/combobox";

const COUNTRIES = [
  "Australia", "Austria", "Belgium", "Brazil", "Canada", "Denmark", "Finland", "France", "Germany",
  "India", "Ireland", "Italy", "Japan", "Mexico", "Netherlands", "New Zealand", "Norway", "Portugal",
  "Singapore", "South Korea", "Spain", "Sweden", "Switzerland", "United Kingdom", "United States",
].map((label) => ({ value: label.toLowerCase().replace(/\s+/g, "-"), label }));

export function ComboboxDemo() {
  const labelId = useId();
  return (
    <div className="flex flex-col gap-2">
      <label id={labelId} className="text-sm font-medium">
        Shipping country
      </label>
      <Combobox aria-labelledby={labelId} options={COUNTRIES} placeholder="Search countries" />
    </div>
  );
}
