"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { activity, distance, dur, ease, exitDur, scale, spring, stagger } from "@/lib/motion/tokens";

export type AiResponseStatus = "thinking" | "streaming" | "done" | "error";

export interface AiResponseProps extends Omit<ComponentPropsWithoutRef<"article">, "children"> {
  /** The answer so far. Plain text; a blank line starts a new paragraph. Append to it as tokens arrive. */
  text: string;
  /** Where the response is. Default "done". */
  status?: AiResponseStatus;
  /** The model's reasoning, shown in a collapsed "Thought for…" disclosure. */
  reasoning?: string;
  /** How long it thought, e.g. "6 seconds". */
  thoughtFor?: string;
  /** Shown instead of actions when `status` is "error". */
  errorMessage?: string;
  /** Adds a Retry action (and the error state's retry button). */
  onRetry?: () => void;
  /** Called after the answer is copied. Copying uses the Clipboard API. */
  onCopied?: (text: string) => void;
  /** Extra actions after Copy and Retry (e.g. feedback buttons). */
  actions?: ReactNode;
}

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/**
 * A streamed AI answer. New words settle in with a short fade while the rest
 * of the text stays still, the reasoning folds away behind one line, and the
 * actions arrive only when the answer is finished.
 */
export function AiResponse({
  text,
  status = "done",
  reasoning,
  thoughtFor,
  errorMessage = "The response stopped before it finished.",
  onRetry,
  onCopied,
  actions,
  className,
  ...rest
}: AiResponseProps) {
  const { reduced } = useMotionPreference();
  // Words present on mount are shown as they are; only words that arrive later animate.
  const [settled] = useState(() => countWords(text));
  const [showReasoning, setShowReasoning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  // Announce transitions once, adjusting state during render rather than in an effect.
  const [prevStatus, setPrevStatus] = useState(status);
  if (prevStatus !== status) {
    setPrevStatus(status);
    if (status === "done") setAnnouncement("Response complete");
    else if (status === "error") setAnnouncement(errorMessage);
  }
  const reasoningId = useId();


  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), activity.copiedHold * 1000);
    return () => clearTimeout(t);
  }, [copied]);

  const paragraphs = useMemo(() => {
    let index = 0;
    return text
      .split(/\n\s*\n/)
      .filter((p) => p.trim())
      .map((p) =>
        p
          .trim()
          .split(/(\s+)/)
          .filter(Boolean)
          .map((token) => (/^\s+$/.test(token) ? { space: token } : { word: token, index: index++ })),
      );
  }, [text]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard blocked (insecure context or denied): still report the attempt.
    }
    setCopied(true);
    onCopied?.(text);
  };

  const wordAnimation = reduced
    ? "animate-[su-fade-in_var(--su-dur-fast)_var(--su-ease-out)_both]"
    : "animate-[su-word-in_var(--su-dur-base)_var(--su-ease-out)_both]";

  const streaming = status === "streaming";
  const lastParagraph = paragraphs.length - 1;

  return (
    <article
      aria-busy={status === "thinking" || streaming}
      className={cn("w-full max-w-prose text-[15px] leading-7 text-su-fg", className)}
      {...rest}
    >
      {(status === "thinking" || reasoning) && (
        <div className="mb-3">
          {reasoning ? (
            <button
              type="button"
              aria-expanded={showReasoning}
              aria-controls={reasoningId}
              onClick={() => setShowReasoning((s) => !s)}
              className="-ms-2 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-2 text-sm text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
            >
              {status === "thinking" ? <ThinkingLabel reduced={reduced} /> : <>Thought for {thoughtFor ?? "a moment"}</>}
              <motion.svg
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden
                className="size-3"
                animate={{ rotate: showReasoning ? 90 : 0 }}
                transition={reduced ? { duration: 0 } : spring.layout}
              >
                <path d="M4.5 3 7.5 6l-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </motion.svg>
            </button>
          ) : (
            <p className="inline-flex min-h-11 items-center text-sm text-su-muted">
              <ThinkingLabel reduced={reduced} />
            </p>
          )}
          <AnimatePresence initial={false} mode="popLayout">
            {reasoning && showReasoning && (
              <motion.div
                key="reasoning"
                id={reasoningId}
                initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)", transition: reduced ? { duration: dur.fast } : spring.layout }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: dur.fast } }
                    : { opacity: 0, clipPath: "inset(0 0 100% 0)", transition: { duration: exitDur(dur.base), ease: ease.out } }
                }
                className="mt-1 border-s-2 border-su-border ps-4 text-sm leading-6 whitespace-pre-line text-su-muted"
              >
                {reasoning}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <motion.div layout={reduced ? false : "position"} transition={spring.layout} className="flex flex-col gap-4">
        {paragraphs.map((tokens, p) => (
          <p key={p}>
            {tokens.map((t, i) =>
              "space" in t ? (
                " "
              ) : (
                <span key={i} data-ai-word={t.index >= settled ? "new" : undefined}
                  className={t.index >= settled ? wordAnimation : undefined}>
                  {t.word}
                </span>
              ),
            )}
            {streaming && p === lastParagraph && <Caret />}
          </p>
        ))}
        {streaming && paragraphs.length === 0 && (
          <p>
            <Caret />
          </p>
        )}
      </motion.div>

      <AnimatePresence>
        {status === "error" && (
          <motion.div
            key="error"
            role="alert"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: dur.fast, ease: ease.out } }}
            exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
            className="mt-4 flex flex-wrap items-center gap-3 rounded-su-md bg-su-bg px-3 py-2 text-sm text-su-muted ring-1 ring-su-border"
          >
            <span className="flex-1">{errorMessage}</span>
            {onRetry && (
              <button type="button" onClick={onRetry} className={action}>
                Try again
              </button>
            )}
          </motion.div>
        )}
        {status === "done" && (
          <motion.div
            key="actions"
            className="mt-3 -ms-2 flex items-center gap-1"
            initial="hidden"
            animate="shown"
            exit="hidden"
            variants={{ shown: { transition: { staggerChildren: stagger.tight } }, hidden: {} }}
          >
            <ActionSlot reduced={reduced}>
              <button type="button" onClick={copy} className={iconAction} aria-label={copied ? "Copied" : "Copy response"}>
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.svg
                    key={copied ? "done" : "copy"}
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden
                    className="size-4"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter, filter: `blur(${distance.crossfadeBlur}px)` }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: dur.fast, ease: ease.out } }}
                    exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                  >
                    {copied ? (
                      <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    ) : (
                      <>
                        <rect x="5.5" y="5.5" width="8" height="8" rx="1.75" stroke="currentColor" strokeWidth="1.3" />
                        <path d="M10.5 3.5v-.25A1.25 1.25 0 0 0 9.25 2H3.75A1.25 1.25 0 0 0 2.5 3.25v5.5A1.25 1.25 0 0 0 3.75 10H4" stroke="currentColor" strokeWidth="1.3" />
                      </>
                    )}
                  </motion.svg>
                </AnimatePresence>
              </button>
            </ActionSlot>
            {onRetry && (
              <ActionSlot reduced={reduced}>
                <button type="button" onClick={onRetry} className={iconAction} aria-label="Regenerate response">
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
                    <path d="M13 8a5 5 0 1 1-1.46-3.54M13 2.75v2.5h-2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </ActionSlot>
            )}
            {actions && <ActionSlot reduced={reduced}>{actions}</ActionSlot>}
          </motion.div>
        )}
      </AnimatePresence>

      <span role="status" className="sr-only">
        {announcement}
      </span>
    </article>
  );
}

function ActionSlot({ children, reduced }: { children: ReactNode; reduced: boolean }) {
  return (
    <motion.span
      className="inline-flex"
      variants={{
        hidden: reduced ? { opacity: 0 } : { opacity: 0, y: distance.tooltipOffset },
        shown: { opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.out } },
      }}
    >
      {children}
    </motion.span>
  );
}

function ThinkingLabel({ reduced }: { reduced: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      Thinking
      <span aria-hidden className="inline-flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={cn(
              "size-1 rounded-full bg-current",
              reduced ? "opacity-60" : "animate-[su-dot_var(--su-dur-dots)_var(--su-ease-in-out)_infinite]",
            )}
            style={reduced ? undefined : { animationDelay: `${i * stagger.loose * 2}s` }}
          />
        ))}
      </span>
    </span>
  );
}

/** A steady block caret at the end of streaming text. Steady, not blinking: the text itself is moving. */
function Caret() {
  return (
    <span
      aria-hidden
      data-ai-caret=""
      className="ms-0.5 inline-block h-[1.1em] w-[0.45em] translate-y-[0.18em] rounded-[2px] bg-su-fg/70"
    />
  );
}

const action =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 text-sm font-medium text-su-fg outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-border focus-visible:ring-2 focus-visible:ring-su-accent";
const iconAction =
  "grid size-11 cursor-pointer place-items-center rounded-full text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-border hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent";
