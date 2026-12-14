"use client";

import { AvatarStack } from "@/components/avatar-stack";

const TEAM = ["Maya Chen", "Leo Park", "Ines Duarte", "Sam Ortiz", "Priya Nair", "Tom Becker", "Ana Lima"].map((name) => ({ name }));

export function AvatarStackDemo() {
  return (
    <div className="flex items-center gap-4 rounded-full border border-su-border bg-su-surface py-2 ps-2 pe-5 shadow-su-sm">
      <AvatarStack people={TEAM} max={4} />
      <span className="text-sm text-su-muted">7 people editing</span>
    </div>
  );
}
