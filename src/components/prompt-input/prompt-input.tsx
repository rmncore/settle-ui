"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useControllableState } from "@/lib/use-controllable-state";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale, spring } from "@/lib/motion/tokens";

export interface PromptAttachment {
  /** Unique id. */
  id: string;
  /** File name shown on the chip. */
  name: string;
  /** Secondary text, e.g. "2.4 MB" or "PDF". */
  detail?: string;
}

export interface PromptInputProps
  extends Omit<ComponentPropsWithoutRef<"form">, "onSubmit" | "defaultValue" | "onChange" | "children"> {
  /** Draft text (controlled). */
  value?: string;
  /** Initial draft when uncontrolled. */
  defaultValue?: string;
  /** Called on every edit. */
  onValueChange?: (value: string) => void;
  /** Called with the trimmed text when the user sends. Uncontrolled drafts clear themselves. */
  onSubmit: (text: string) => void;
  /** A response is being generated: the send button becomes Stop and Enter does nothing. */
  busy?: boolean;
  /** Called when the user presses Stop while `busy`. */
  onStop?: () => void;
  /** Placeholder text. */
  placeholder?: string;
  /** Accessible name of the text box. Default "Message". */
  label?: string;
  /** Rows the box grows to before it scrolls. Default 8. */
  maxRows?: number;
  /** Files attached to the draft, shown as chips above the text. */
  attachments?: readonly PromptAttachment[];
  /** Called when the user removes an attachment. Without it, chips have no remove button. */
  onRemoveAttachment?: (id: string) => void;
  /** Controls on the start side of the bottom row (attach button, model picker…). */
  toolbar?: ReactNode;
  /** Disables typing and sending. */
  disabled?: boolean;
}

/** Line height of the text box in px (`leading-6`). */
const LINE = 24;

/**
 * A chat composer. The box grows with the text (instantly, never animated),
 * Enter sends and Shift+Enter breaks the line, and the send button turns into
 * Stop while a response streams, crossfading its icon in place.
 */
export function PromptInput({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  busy = false,
  onStop,
  placeholder = "Ask anything",
  label = "Message",
  maxRows = 8,
  attachments = [],
  onRemoveAttachment,
  toolbar,
  disabled = false,
  className,
  ...rest
}: PromptInputProps) {
  const { reduced } = useMotionPreference();
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const hintId = useId();
  const canSend = !disabled && !busy && text.trim().length > 0;

  // Grow with the content up to `maxRows`, then scroll. A layout change, so it is instant.
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, LINE * maxRows)}px`;
  }, [text, maxRows]);

  const send = () => {
    if (!canSend) return;
    onSubmit(text.trim());
    if (value === undefined) setText("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    send();
  };

  const iconFrom = reduced
    ? { opacity: 0 }
    : { opacity: 0, scale: scale.enter, filter: `blur(${distance.crossfadeBlur}px)` };

  return (
    <form
      {...rest}
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) onStop?.();
        else send();
      }}
      className={cn(
        "w-full rounded-su-xl border border-su-border bg-su-surface p-2 shadow-su-sm",
        "transition-[border-color,box-shadow] duration-(--su-dur-fast) ease-su-standard",
        "focus-within:border-su-accent/50 focus-within:shadow-su-md",
        disabled && "opacity-60",
        className,
      )}
    >
      {attachments.length > 0 && (
        <ul aria-label="Attachments" className="flex flex-wrap gap-1.5 px-1 pt-1 pb-2">
          <AnimatePresence initial={false} mode="popLayout">
            {attachments.map((file) => (
              <motion.li
                key={file.id}
                layout={reduced ? false : "position"}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter }}
                animate={{ opacity: 1, scale: 1, transition: { duration: dur.base, ease: ease.out } }}
                exit={{
                  ...(reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter }),
                  transition: { duration: exitDur(dur.fast), ease: ease.out },
                }}
                transition={spring.layout}
                className="flex min-h-9 max-w-56 items-center gap-2 rounded-su-md bg-su-bg ps-2.5 pe-1 text-xs ring-1 ring-su-border"
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0 text-su-muted">
                  <path
                    d="M4 1.75h5.25L12.5 5v9.25H4z M9 1.75V5.25h3.5"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="min-w-0 truncate font-medium">{file.name}</span>
                {file.detail && <span className="shrink-0 text-su-muted">{file.detail}</span>}
                {onRemoveAttachment ? (
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => {
                      onRemoveAttachment(file.id);
                      areaRef.current?.focus();
                    }}
                    className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-border hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
                  >
                    <svg viewBox="0 0 12 12" aria-hidden className="size-2.5">
                      <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  </button>
                ) : (
                  <span className="w-1.5" />
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <textarea
        ref={areaRef}
        rows={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label={label}
        aria-describedby={hintId}
        disabled={disabled}
        className="block max-h-[calc(var(--rows)*1.5rem)] min-h-6 w-full resize-none bg-transparent px-2 pt-1 text-[15px] leading-6 text-su-fg outline-none placeholder:text-su-muted"
        style={{ ["--rows" as string]: maxRows }}
      />
      <span id={hintId} className="sr-only">
        Enter to send, Shift+Enter for a new line.
      </span>

      <div className="mt-2 flex items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-1">{toolbar}</div>
        <motion.button
          type="submit"
          aria-label={busy ? "Stop response" : "Send message"}
          disabled={busy ? !onStop : !canSend}
          whileTap={reduced ? undefined : { scale: scale.press }}
          transition={{ duration: dur.instant, ease: ease.out }}
          data-prompt-send={busy ? "stop" : "send"}
          className={cn(
            "relative grid size-11 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full outline-none",
            "transition-colors duration-(--su-dur-fast) ease-su-standard focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-surface",
            busy || canSend ? "bg-su-fg text-su-bg" : "bg-su-border text-su-muted",
            "disabled:cursor-default",
          )}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={busy ? "stop" : "send"}
              aria-hidden
              initial={iconFrom}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: dur.fast, ease: ease.out } }}
              exit={{ ...iconFrom, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
              className="grid place-items-center"
            >
              {busy ? (
                <svg viewBox="0 0 16 16" className="size-3.5">
                  <rect x="3" y="3" width="10" height="10" rx="2" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" fill="none" className="size-4">
                  <path
                    d="M8 13V3.5M3.75 7.5 8 3.25l4.25 4.25"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </form>
  );
}
