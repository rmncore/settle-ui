"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, scale, travel } from "@/lib/motion/tokens";
import { useControllableState } from "@/lib/use-controllable-state";
import { RollingNumber } from "../rolling-number";

export interface ProfileStat {
  label: string;
  value: number;
}

export interface ProfileCardProps extends Omit<ComponentPropsWithoutRef<"article">, "title"> {
  /** Display name. */
  name: string;
  /** Handle or role line under the name, e.g. "@mira · Product designer". */
  subtitle?: ReactNode;
  /** Photo URL. Without one, initials are shown. */
  avatarSrc?: string;
  /** One or two sentences. */
  bio?: ReactNode;
  /** Followers, not counting you. The card adds one while you follow. */
  followers: number;
  /** Other numbers shown beside followers, e.g. posts and following. */
  stats?: readonly ProfileStat[];
  /** You follow this person (controlled). */
  following?: boolean;
  /** You follow at first (uncontrolled). Default false. */
  defaultFollowing?: boolean;
  /** Called when the user follows or unfollows. */
  onFollowingChange?: (following: boolean) => void;
  /** Extra actions beside Follow, e.g. a Message button. */
  actions?: ReactNode;
  /** BCP 47 locale for numbers. Default "en-US". */
  locale?: string;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

const FULL: Intl.NumberFormatOptions = {};
const COMPACT: Intl.NumberFormatOptions = { notation: "compact", maximumFractionDigits: 1 };
/** Exact below 10,000 (so following rolls the last digit), compact above. */
const statFormat = (v: number) => (Math.abs(v) < 10_000 ? FULL : COMPACT);

const Plus = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
    <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const Tick = ({ reduced }: { reduced: boolean }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
    <motion.path
      d="m3.5 8.5 3 3 6-7"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reduced ? { opacity: 0 } : { pathLength: 0 }}
      animate={reduced ? { opacity: 1 } : { pathLength: 1 }}
      transition={{ duration: dur.base, ease: ease.out, delay: reduced ? 0 : dur.instant }}
    />
  </svg>
);

/**
 * A person at a glance: photo, name, a line of bio and their numbers. Follow
 * is the one moment of motion: the label rolls to "Following" with a drawn
 * tick, the button settles into a quieter style, and the follower count rolls
 * by one. The button never changes width.
 */
export function ProfileCard({
  name,
  subtitle,
  avatarSrc,
  bio,
  followers,
  stats = [],
  following: followingProp,
  defaultFollowing = false,
  onFollowingChange,
  actions,
  locale = "en-US",
  className,
  ...rest
}: ProfileCardProps) {
  const { reduced } = useMotionPreference();
  const [following, setFollowing] = useControllableState({
    value: followingProp,
    defaultValue: defaultFollowing,
    onChange: onFollowingChange,
  });
  const nameId = useId();
  const rise = `${travel.lineIn * 100}%`;
  const fall = `-${travel.lineOut * 100}%`;
  const blur = `blur(${distance.crossfadeBlur}px)`;

  const label = (on: boolean) => (
    <span className="inline-flex items-center gap-1.5">
      {on ? <Tick reduced={reduced} /> : <Plus />}
      {on ? "Following" : "Follow"}
    </span>
  );

  const allStats: ProfileStat[] = [{ label: "Followers", value: followers + (following ? 1 : 0) }, ...stats];

  return (
    <article
      aria-labelledby={nameId}
      className={cn(
        "w-full max-w-sm rounded-su-xl border border-su-border bg-su-surface p-6 text-center shadow-su-sm",
        className,
      )}
      {...rest}
    >
      <div className="mx-auto grid size-20 place-items-center overflow-hidden rounded-full bg-su-border text-xl font-semibold text-su-muted ring-4 ring-su-bg">
        {avatarSrc ? (
          // eslint-disable-next-line @next/next/no-img-element -- consumer-supplied URL of any origin
          <img src={avatarSrc} alt="" className="size-full object-cover" />
        ) : (
          <span aria-hidden>{initials(name)}</span>
        )}
      </div>
      <h3 id={nameId} className="mt-4 text-lg font-semibold tracking-[-0.01em]">
        {name}
      </h3>
      {subtitle && <p className="mt-0.5 text-sm text-su-muted">{subtitle}</p>}
      {bio && <p className="mx-auto mt-3 max-w-[30ch] text-sm text-pretty text-su-muted">{bio}</p>}

      <dl className="mt-5 flex justify-center divide-x divide-su-border">
        {allStats.map((s) => (
          <div key={s.label} data-profile-stat={s.label} className="flex flex-1 flex-col-reverse px-3">
            <dt className="text-xs text-su-muted">{s.label}</dt>
            <dd className="text-base font-semibold">
              <RollingNumber value={s.value} locale={locale} format={statFormat(s.value)} />
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex justify-center gap-2">
        <motion.button
          type="button"
          aria-label={`Follow ${name}`}
          aria-pressed={following}
          data-following={following ? "" : undefined}
          onClick={() => setFollowing(!following)}
          whileTap={reduced ? undefined : { scale: scale.press }}
          transition={{ duration: dur.instant, ease: ease.out }}
          className={cn(
            "relative inline-grid h-11 min-w-0 flex-1 cursor-pointer place-items-center overflow-hidden rounded-full border px-5 text-sm font-medium outline-none select-none",
            "transition-[background-color,border-color,color] duration-(--su-dur-base) ease-su-standard",
            "focus-visible:ring-2 focus-visible:ring-su-accent focus-visible:ring-offset-2 focus-visible:ring-offset-su-surface",
            following
              ? "border-su-border bg-su-surface text-su-fg pointer-fine:hover:bg-su-border"
              : "border-transparent bg-su-fg text-su-bg pointer-fine:hover:opacity-90",
          )}
        >
          {/* Both labels reserve space so the button never changes width. */}
          <span aria-hidden className="invisible col-start-1 row-start-1">
            {label(true)}
          </span>
          <span aria-hidden className="invisible col-start-1 row-start-1">
            {label(false)}
          </span>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={following ? "on" : "off"}
              data-follow-label={following ? "following" : "follow"}
              className="col-start-1 row-start-1"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: rise, filter: blur }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: reduced ? dur.fast : dur.base, ease: ease.out } }}
              exit={
                reduced
                  ? { opacity: 0, transition: { duration: exitDur(dur.fast) } }
                  : { opacity: 0, y: fall, filter: blur, transition: { duration: exitDur(dur.base), ease: ease.out } }
              }
            >
              {label(following)}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        {actions}
      </div>
    </article>
  );
}
