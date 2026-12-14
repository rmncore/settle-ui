"use client";

import { useId, useState } from "react";
import { OtpInput } from "@/components/otp-input";
import { cn } from "@/lib/cn";

/** The demo's "correct" code. Anything else is rejected so the error state can be seen. */
const CODE = "482913";

export function OtpInputDemo({ compact = false }: { compact?: boolean }) {
  const labelId = useId();
  const hintId = useId();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "wrong" | "ok">("idle");

  return (
    <div className={cn("flex flex-col items-center text-center", compact ? "gap-4" : "gap-6")}>
      <div>
        <p id={labelId} className={cn("font-semibold tracking-tight", compact ? "text-lg" : "text-2xl")}>
          Enter verification code
        </p>
        <p id={hintId} className="mt-1 text-sm text-su-muted">
          Sent to (•••) •••-4821. Try {CODE}.
        </p>
      </div>
      <OtpInput
        aria-labelledby={labelId}
        aria-describedby={hintId}
        value={value}
        groupSize={3}
        invalid={status === "wrong"}
        disabled={status === "ok"}
        onValueChange={(v) => {
          setValue(v);
          if (status === "wrong") setStatus("idle");
        }}
        onComplete={(v) => setStatus(v === CODE ? "ok" : "wrong")}
      />
      <p role="status" className="min-h-5 text-sm text-su-muted">
        {status === "wrong" && "That code didn't match. Check the message and try again."}
        {status === "ok" && "Verified. Signing you in…"}
      </p>
      {status === "ok" && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            setStatus("idle");
          }}
          className="min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          Start again
        </button>
      )}
    </div>
  );
}
