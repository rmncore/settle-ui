"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, exitDur, scale, spring, stagger } from "@/lib/motion/tokens";

export interface Session {
  id: string;
  device: "desktop" | "laptop" | "phone" | "tablet";
  /** e.g. "Chrome on Windows 11". */
  name: string;
  /** e.g. "Mumbai, India". */
  location: string;
  /** IP or other identifier shown after the location. */
  address?: string;
  /** e.g. "Active now", "Last active yesterday". */
  lastActive: string;
  /** The device the user is on now. Never shows a sign-out button. */
  current?: boolean;
  /** Signed in from a place not seen before. */
  newLocation?: boolean;
}

export interface SessionListProps extends Omit<ComponentPropsWithoutRef<"section">, "children" | "title"> {
  /** Sessions to show (controlled). Remove an item to animate it out. */
  sessions: readonly Session[];
  /** The user asked to sign this session out. */
  onSignOut: (id: string) => void;
  /** The user asked to sign out every session except the current one. */
  onSignOutOthers?: () => void;
  /** Card title. */
  title?: ReactNode;
}

/** Latest start for the last row when several leave together, seconds. */
const STAGGER_CAP = 0.4;

/** Devices you're signed in on; signed-out rows fold away and the rest close the gap. */
export function SessionList({
  sessions,
  onSignOut,
  onSignOutOthers,
  title = "Active sessions",
  className,
  ...rest
}: SessionListProps) {
  const { reduced } = useMotionPreference();
  const titleId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const focusNext = useRef<string | null | undefined>(undefined);
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const [announcement, setAnnouncement] = useState("");
  const others = sessions.filter((s) => !s.current);
  const exitStep = others.length > 1 ? Math.min(stagger.base, STAGGER_CAP / (others.length - 1)) : 0;

  // After the list changes, put focus where the removed button was.
  useEffect(() => {
    if (focusNext.current === undefined) return;
    const target = focusNext.current ? buttons.current.get(focusNext.current) : null;
    (target ?? listRef.current)?.focus();
    focusNext.current = undefined;
  }, [sessions]);

  const signOut = (session: Session) => {
    const removable = others.filter((s) => !pending.has(s.id));
    const i = removable.findIndex((s) => s.id === session.id);
    focusNext.current = (removable[i + 1] ?? removable[i - 1])?.id ?? null;
    setPending((p) => new Set(p).add(session.id));
    setAnnouncement(`Signed out ${session.name}`);
    onSignOut(session.id);
  };

  const signOutOthers = () => {
    focusNext.current = null;
    setAnnouncement(`Signed out ${others.length} other ${others.length === 1 ? "session" : "sessions"}`);
    onSignOutOthers?.();
  };

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "w-full rounded-su-xl border border-su-border bg-su-surface p-2 shadow-su-sm",
        className,
      )}
      {...rest}
    >
      <header className="flex items-center justify-between gap-4 px-3 pt-2 pb-3">
        <h3 id={titleId} className="text-sm font-semibold tracking-tight">
          {title}
        </h3>
        {others.length > 0 && onSignOutOthers && (
          <button type="button" onClick={signOutOthers} className={quietButton}>
            Sign out all others
          </button>
        )}
      </header>
      <LayoutGroup>
        <ul ref={listRef} tabIndex={-1} className="flex flex-col outline-none">
          <AnimatePresence initial={false} mode="popLayout">
            {sessions.map((session) => {
              const order = others.length - 1 - others.indexOf(session);
              return (
                <motion.li
                  key={session.id}
                  layout={reduced ? false : "position"}
                  transition={spring.layout}
                  exit={
                    reduced
                      ? { opacity: 0, transition: { duration: dur.fast, ease: ease.out } }
                      : {
                          opacity: 0,
                          scale: scale.enter,
                          transition: {
                            duration: exitDur(dur.base),
                            ease: ease.out,
                            delay: pending.has(session.id) ? 0 : Math.max(0, order) * exitStep,
                          },
                        }
                  }
                  data-session=""
                  className="flex items-center gap-3 rounded-su-md px-3 py-3 [&+&]:border-t [&+&]:border-su-border"
                >
                  <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-items-center rounded-su-sm bg-su-bg text-su-muted ring-1 ring-su-border"
                  >
                    <DeviceGlyph device={session.device} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <span className="truncate">{session.name}</span>
                      {session.current && (
                        <span className="shrink-0 rounded-full bg-su-bg px-2 py-0.5 text-[11px] text-su-muted ring-1 ring-su-border">
                          This device
                        </span>
                      )}
                      {session.newLocation && (
                        <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] text-su-accent ring-1 ring-su-accent/40">
                          New location
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-su-muted">
                      {session.location}
                      {session.address && <> · {session.address}</>} · {session.lastActive}
                    </p>
                  </div>
                  {!session.current && (
                    <button
                      ref={(el) => {
                        if (el) buttons.current.set(session.id, el);
                        else buttons.current.delete(session.id);
                      }}
                      type="button"
                      aria-label={`Sign out ${session.name}`}
                      disabled={pending.has(session.id)}
                      onClick={() => signOut(session)}
                      className={quietButton}
                    >
                      Sign out
                    </button>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </LayoutGroup>
      {others.length === 0 && (
        <p className="px-3 pt-1 pb-2 text-xs text-su-muted">No other devices are signed in.</p>
      )}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}

const quietButton = cn(
  "inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full px-3 text-xs font-medium text-su-muted outline-none",
  "transition-colors duration-(--su-dur-fast) ease-su-standard hover:bg-su-bg hover:text-su-fg",
  "focus-visible:ring-2 focus-visible:ring-su-accent disabled:opacity-40",
);

function DeviceGlyph({ device }: { device: Session["device"] }) {
  const common = {
    viewBox: "0 0 20 20",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "size-4",
  };
  switch (device) {
    case "phone":
      return (
        <svg {...common}>
          <rect x="6" y="2.5" width="8" height="15" rx="2" />
          <path d="M9 15h2" />
        </svg>
      );
    case "tablet":
      return (
        <svg {...common}>
          <rect x="4" y="2.5" width="12" height="15" rx="2" />
          <path d="M9 15h2" />
        </svg>
      );
    case "desktop":
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="15" height="10" rx="1.5" />
          <path d="M7 17h6M10 13.5V17" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="4" y="4" width="12" height="8.5" rx="1.5" />
          <path d="M2 15.5h16" />
        </svg>
      );
  }
}
