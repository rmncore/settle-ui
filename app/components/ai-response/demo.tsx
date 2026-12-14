"use client";

import { useState } from "react";
import { AiResponse } from "@/components/ai-response";
import { useDemoStream } from "./use-demo-stream";

const QUESTION = "Can I end my lease early if I move for work?";
const ANSWER = `Yes, but only through the break clause. Your lease (clause 9.2) lets either side end it after the first twelve months with two months' written notice, so the earliest you could leave is 31 May 2027.

If you need to go sooner, the landlord can agree to a surrender. That usually means paying rent until a new tenant moves in, plus a re-letting fee capped at one month's rent.

Send the notice by email and post, and keep proof of delivery.`;
const REASONING = `Found the break clause in section 9.2 and the minimum term in 2.1.
Checked whether job relocation is named as a special case: it isn't.
Re-letting fee cap is in schedule 3.`;

export function AiResponseDemo({ compact = false }: { compact?: boolean }) {
  const [run, setRun] = useState(0);
  const { text, status } = useDemoStream(ANSWER, { run });
  return (
    <div className="flex w-[min(36rem,calc(100vw-3rem))] flex-col gap-6">
      {!compact && (
        <p className="self-end rounded-su-lg rounded-ee-su-sm bg-su-surface px-4 py-2 text-[15px] ring-1 ring-su-border">{QUESTION}</p>
      )}
      <AiResponse
        text={compact ? text.split("\n\n")[0]! : text}
        status={status}
        reasoning={REASONING}
        thoughtFor="4 seconds"
        onRetry={() => setRun((r) => r + 1)}
        className={compact ? "min-h-56" : "min-h-96"}
      />
    </div>
  );
}
