"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { activity, distance, dur, ease, exitDur, scale, spring, stagger } from "@/lib/motion/tokens";

export interface ChatMessage {
  /** Unique id; keep it stable while a message streams. */
  id: string;
  /** Who wrote it. User messages sit on the end side in a bubble; assistant messages read as plain text. */
  role: "user" | "assistant";
  /** The message body. Pass an `AiResponse` for streamed answers. */
  content: ReactNode;
  /** Optional time, e.g. "09:41". */
  time?: string;
}

export interface ChatProps extends Omit<ComponentPropsWithoutRef<"section">, "children"> {
  /** The conversation, oldest first. Append to add messages. */
  messages: readonly ChatMessage[];
  /** The assistant is preparing a reply: shows a typing bubble at the end. */
  typing?: boolean;
  /** Pinned under the thread, usually a `PromptInput`. */
  composer?: ReactNode;
  /** Accessible name of the thread. Default "Conversation". */
  label?: string;
  /** Shown when there are no messages. */
  emptyState?: ReactNode;
}

/**
 * A conversation thread. New messages rise from the composer, the thread
 * follows the newest message only while you are at the bottom, and if you
 * have scrolled up to read, a small "Jump to latest" pill waits instead.
 */
export function Chat({
  messages,
  typing = false,
  composer,
  label = "Conversation",
  emptyState,
  className,
  ...rest
}: ChatProps) {
  const { reduced } = useMotionPreference();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const [behind, setBehind] = useState(false);
  const lastId = messages.at(-1)?.id;
  const lastRole = messages.at(-1)?.role;

  const toBottom = (smooth: boolean) => {
    const el = scrollerRef.current;
    if (!el) return;
    if (smooth && !reduced && typeof el.scrollTo === "function") {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    } else {
      el.scrollTop = el.scrollHeight;
    }
  };

  // Start at the newest message.
  useLayoutEffect(() => {
    toBottom(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount only
  }, []);

  // A new message (or the typing bubble): follow it if we were at the bottom, otherwise offer the pill.
  // Your own message always brings you down to it.
  const prev = useRef({ lastId, typing });
  useLayoutEffect(() => {
    const p = prev.current;
    prev.current = { lastId, typing };
    if (p.lastId === lastId && (p.typing || !typing)) return;
    if (atBottom.current || (p.lastId !== lastId && lastRole === "user")) {
      atBottom.current = true;
      setBehind(false);
      toBottom(true);
    } else setBehind(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when a message or the typing bubble is added
  }, [lastId, typing]);

  // Streaming content grows without new messages: keep pinned to the bottom while stuck there.
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const ro = new ResizeObserver(() => {
      if (atBottom.current) toBottom(false);
    });
    ro.observe(content);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one observer for the life of the thread
  }, []);

  // Only scrolling up leaves the bottom: a smooth scroll on its way down must not count as "left".
  const lastTop = useRef(0);
  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const top = el.scrollTop;
    if (el.scrollHeight - top - el.clientHeight < activity.stickToBottom) {
      atBottom.current = true;
      setBehind(false);
    } else if (top < lastTop.current - 1) {
      atBottom.current = false;
    }
    lastTop.current = top;
  };

  const rise = activity.messageRise;

  return (
    <section
      aria-label={label}
      className={cn(
        "relative flex h-[32rem] w-full flex-col overflow-hidden rounded-su-xl border border-su-border bg-su-surface shadow-su-sm",
        className,
      )}
      {...rest}
    >
      <div
        ref={scrollerRef}
        role="log"
        aria-label={`${label} messages`}
        tabIndex={0}
        onScroll={onScroll}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-6 pb-4 outline-none focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-inset"
      >
        <div ref={contentRef} className="flex flex-col gap-5">
          {messages.length === 0 && !typing && (
            <div className="grid min-h-48 place-items-center text-center text-sm text-su-muted">
              {emptyState ?? "Ask a question to start."}
            </div>
          )}
          <AnimatePresence initial={false}>
            {messages.map((m) => {
              const user = m.role === "user";
              return (
                <motion.article
                  key={m.id}
                  data-role={m.role}
                  aria-label={user ? "You" : "Assistant"}
                  layout={reduced ? false : "position"}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : user
                        ? { opacity: 0, y: rise, scale: scale.enter }
                        : { opacity: 0, y: rise / 2 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                  transition={{
                    default: { duration: reduced ? dur.fast : dur.base, ease: ease.out },
                    layout: spring.layout,
                  }}
                  className={cn(
                    "flex max-w-[85%] flex-col gap-1",
                    user ? "origin-bottom-right self-end rtl:origin-bottom-left" : "self-start",
                  )}
                >
                  <div
                    className={cn(
                      "text-[15px] leading-7",
                      user && "rounded-su-lg rounded-ee-su-sm bg-su-bg px-4 py-2 ring-1 ring-su-border",
                    )}
                  >
                    {m.content}
                  </div>
                  {m.time && (
                    <span className={cn("px-1 text-[11px] tabular-nums text-su-muted", user && "self-end")}>{m.time}</span>
                  )}
                </motion.article>
              );
            })}
            {typing && (
              <motion.div
                key="typing"
                layout={reduced ? false : "position"}
                data-chat-typing=""
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: scale.enter }}
                animate={{ opacity: 1, scale: 1, transition: { duration: dur.base, ease: ease.out } }}
                exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                className="flex h-9 origin-bottom-left items-center gap-1 self-start rounded-full bg-su-bg px-3.5 ring-1 ring-su-border rtl:origin-bottom-right"
              >
                <span className="sr-only">Assistant is typing</span>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    aria-hidden
                    className={cn(
                      "size-1.5 rounded-full bg-su-muted",
                      !reduced && "animate-[su-dot_var(--su-dur-dots)_var(--su-ease-in-out)_infinite]",
                    )}
                    style={reduced ? undefined : { animationDelay: `${i * stagger.loose * 2}s` }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {behind && (
          <motion.button
            type="button"
            onClick={() => {
              setBehind(false);
              atBottom.current = true;
              toBottom(true);
            }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.tooltipOffset * 2, scale: scale.enter }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: dur.base, ease: ease.out } }}
            exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
            whileTap={reduced ? undefined : { scale: scale.press }}
            className="absolute inset-x-0 mx-auto flex min-h-11 w-fit cursor-pointer items-center gap-1.5 rounded-full border border-su-border bg-su-surface/90 px-4 text-xs font-medium text-su-fg shadow-su-md outline-none backdrop-blur-[20px] backdrop-saturate-[1.4] focus-visible:ring-2 focus-visible:ring-su-accent"
            style={{ bottom: "calc(var(--chat-composer, 0px) + 0.75rem)" }}
          >
            <svg viewBox="0 0 12 12" fill="none" aria-hidden className="size-3">
              <path d="M6 2v8M2.75 6.75 6 10l3.25-3.25" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Jump to latest
          </motion.button>
        )}
      </AnimatePresence>

      {composer && <ComposerSlot>{composer}</ComposerSlot>}
    </section>
  );
}

/** Holds the composer and publishes its height so the "Jump to latest" pill can sit above it. */
function ComposerSlot({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const section = el?.parentElement;
    if (!el || !section) return;
    const ro = new ResizeObserver(() => section.style.setProperty("--chat-composer", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="shrink-0 px-3 pb-3">
      {children}
    </div>
  );
}
