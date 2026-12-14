"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { Badge } from "@/components/badge";

const TOPICS = ["Design", "Engineering", "Research", "Marketing", "Support"];

export function BadgeDemo() {
  const [topics, setTopics] = useState(TOPICS);
  return (
    <div className="flex max-w-sm flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-2">
        <Badge dot="live" tone="accent">
          Live
        </Badge>
        <Badge>v4.2</Badge>
        <Badge tone="outline" dot="static">
          Draft
        </Badge>
      </div>
      <div className="flex min-h-14 flex-wrap justify-center gap-2">
        <AnimatePresence mode="popLayout">
          {topics.map((t) => (
            <Badge key={t} onRemove={() => setTopics((list) => list.filter((x) => x !== t))}>
              {t}
            </Badge>
          ))}
        </AnimatePresence>
      </div>
      {topics.length < TOPICS.length && (
        <button type="button" onClick={() => setTopics(TOPICS)} className="min-h-11 cursor-pointer rounded-full px-4 text-sm text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent">
          Reset topics
        </button>
      )}
    </div>
  );
}
