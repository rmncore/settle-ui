"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ComponentPropsWithoutRef } from "react";
import { Spinner } from "@/components/button";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, spring } from "@/lib/motion/tokens";

export type AgentStepStatus = "pending" | "running" | "done" | "error";

export interface AgentStep {
  /** Unique id; keep it stable as the step's status changes. */
  id: string;
  /** What the agent is doing, e.g. "Searching flights to Lisbon". */
  label: string;
  /** Live detail under the running step, e.g. "Compared 18 of 40 fares". */
  detail?: string;
  status: AgentStepStatus;
  /** How long it took, e.g. "3.2s". Shown once done. */
  duration?: string;
}

export interface AgentActivityProps extends Omit<ComponentPropsWithoutRef<"section">, "children" | "title"> {
  /** The run's steps in order. Append and update them as the agent works. */
  steps: readonly AgentStep[];
  /** What the run is for, e.g. "Planning your Lisbon trip". */
  title: string;
  /** One line shown once every step is done, e.g. "Found 3 itineraries in 14s". */
  summary?: string;
}

/**
 * What an agent is doing, step by step. The running step shows a live detail
 * line; finished steps draw a check and quiet down; when the run is over the
 * list folds into one summary line you can open again.
 */
export function AgentActivity({ steps, title, summary, className, ...rest }: AgentActivityProps) {
  const { reduced } = useMotionPreference();
  const listId = useId();
  const finished = steps.length > 0 && steps.every((s) => s.status === "done");
  const failed = steps.some((s) => s.status === "error");
  const running = !finished && !failed && steps.length > 0;
  // Open while working; folds when finished unless the user chose otherwise.
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const open = userOpen ?? !finished;
  const [announcement, setAnnouncement] = useState("");
  // Announce the finish once (state adjusted during render); a failure is announced while it stands.
  const [prevFinished, setPrevFinished] = useState(finished);
  if (prevFinished !== finished) {
    setPrevFinished(finished);
    setAnnouncement(finished ? (summary ?? `Completed ${steps.length} steps`) : "");
  }
  const failedStep = steps.find((s) => s.status === "error");
  const status = failedStep ? `Stopped: ${failedStep.label}` : announcement;
  // Steps already finished on mount (and on the server) show their check drawn; only later ones draw in.
  const [initiallyDone] = useState(() => new Set(steps.filter((s) => s.status === "done").map((s) => s.id)));


  const headline = finished ? (summary ?? `Completed ${steps.length} steps`) : title;

  return (
    <section
      aria-label={title}
      className={cn("w-full rounded-su-xl border border-su-border bg-su-surface p-2 shadow-su-sm", className)}
      {...rest}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setUserOpen(!open)}
        className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-su-lg px-3 py-2 text-start outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-bg focus-visible:ring-2 focus-visible:ring-su-accent"
      >
        <span className="grid size-5 shrink-0 place-items-center text-su-muted">
          {running ? <Spinner spinning={!reduced} /> : <StatusGlyph status={failed ? "error" : "done"} reduced={reduced} draw={!(finished && steps.every((s) => initiallyDone.has(s.id)))} />}
        </span>
        <span className="relative min-w-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={headline}
              className="block truncate text-sm font-medium"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.charRise * 2 }}
              animate={{ opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.out } }}
              exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
            >
              {headline}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="shrink-0 text-xs tabular-nums text-su-muted">
          {steps.filter((s) => s.status === "done").length}/{steps.length}
        </span>
        <motion.svg
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden
          className="size-3 shrink-0 text-su-muted"
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : spring.layout}
        >
          <path d="M3 4.5 6 7.5l3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </button>

      <AnimatePresence initial={false} mode="popLayout">
        {open && (
          <motion.ol
            key="steps"
            id={listId}
            initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)", transition: reduced ? { duration: dur.fast } : spring.layout }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: dur.fast } }
                : { opacity: 0, clipPath: "inset(0 0 100% 0)", transition: { duration: exitDur(dur.base), ease: ease.out } }
            }
            className="relative px-3 pt-1 pb-2"
          >
            <AnimatePresence initial={false}>
              {steps.map((step, i) => (
                <motion.li
                  key={step.id}
                  layout={reduced ? false : "position"}
                  data-step-status={step.status}
                  aria-current={step.status === "running" ? "step" : undefined}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.charRise * 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ default: { duration: dur.base, ease: ease.out }, layout: spring.layout }}
                  className="relative flex gap-3 pb-3 last:pb-0"
                >
                  {i < steps.length - 1 && (
                    <span aria-hidden className="absolute start-2.5 top-6 bottom-0.5 w-px -translate-x-1/2 bg-su-border rtl:translate-x-1/2" />
                  )}
                  <span className="relative grid size-5 shrink-0 place-items-center text-su-muted">
                    {step.status === "running" ? (
                      <Spinner spinning={!reduced} className="text-su-accent" />
                    ) : (
                      <StatusGlyph status={step.status} reduced={reduced} draw={!initiallyDone.has(step.id)} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 pt-px">
                    <p
                      className={cn(
                        "flex items-baseline gap-2 text-sm transition-colors duration-(--su-dur-base) ease-su-standard",
                        step.status === "running" || step.status === "error" ? "text-su-fg" : "text-su-muted",
                        step.status === "pending" && "opacity-60",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        {step.label}
                        <span className="sr-only">, {STATUS_TEXT[step.status]}</span>
                      </span>
                      {step.status === "done" && step.duration && (
                        <span className="shrink-0 text-xs tabular-nums">{step.duration}</span>
                      )}
                    </p>
                    <AnimatePresence initial={false} mode="popLayout">
                      {step.status === "running" && step.detail && (
                        <motion.p
                          key={step.detail}
                          className="mt-0.5 truncate text-xs text-su-muted"
                          initial={reduced ? { opacity: 0 } : { opacity: 0, filter: `blur(${distance.crossfadeBlur}px)` }}
                          animate={{ opacity: 1, filter: "blur(0px)", transition: { duration: dur.fast, ease: ease.out } }}
                          exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                        >
                          {step.detail}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ol>
        )}
      </AnimatePresence>

      <span role="status" className="sr-only">
        {status}
      </span>
    </section>
  );
}

const STATUS_TEXT: Record<AgentStepStatus, string> = {
  pending: "waiting",
  running: "in progress",
  done: "done",
  error: "failed",
};

function StatusGlyph({ status, reduced, draw }: { status: AgentStepStatus; reduced: boolean; draw: boolean }) {
  if (status === "pending") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden className="size-5">
        <circle cx="10" cy="10" r="5" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 2.6" />
      </svg>
    );
  }
  if (status === "error") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden className="size-5 text-su-fg">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.4" />
        <path d="M10 6.5v4.25M10 13.4v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden className="size-5" data-step-check="">
      <circle cx="10" cy="10" r="7" className="fill-su-bg" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
      <motion.path
        d="m6.75 10.25 2.25 2.25 4.25-4.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-su-fg"
        initial={!draw ? false : reduced ? { pathLength: 1, opacity: 0 } : { pathLength: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reduced ? dur.fast : dur.base, ease: ease.out }}
      />
    </svg>
  );
}
