"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo, useState, type ComponentPropsWithoutRef, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur, spring, stagger } from "@/lib/motion/tokens";
import { Checkbox } from "../checkbox";
import { PasswordField } from "../login";
import { StatusButton, type ButtonStatus } from "../status-button";
import { TextField } from "../text-field";

export interface SignUpValues {
  name: string;
  email: string;
  password: string;
}

export interface PasswordRule {
  id: string;
  /** Shown in the checklist, e.g. "At least 8 characters". */
  label: string;
  test: (password: string) => boolean;
}

export interface SignUpProps extends Omit<ComponentPropsWithoutRef<"section">, "title" | "onSubmit"> {
  /** Heading. Default "Create your account". */
  title?: ReactNode;
  /** Line under the heading. */
  description?: ReactNode;
  /**
   * Called once every field passes. Resolve when the account exists; throw an `Error` whose
   * message is shown under the button, e.g. "An account with this email already exists".
   */
  onSubmit: (values: SignUpValues) => Promise<void> | void;
  /** Password rules. Every rule must pass. Defaults to length, case, number and symbol. */
  rules?: readonly PasswordRule[];
  /** Terms the user must accept, e.g. <>I agree to the <a href="/terms">Terms</a></>. Omit to skip. */
  terms?: ReactNode;
  /** Shown under the form, e.g. "Already have an account? Sign in". */
  footer?: ReactNode;
}

export const defaultRules: readonly PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "case", label: "Upper and lower case letters", test: (p) => /\p{Lu}/u.test(p) && /\p{Ll}/u.test(p) },
  { id: "number", label: "A number", test: (p) => /\d/.test(p) },
  { id: "symbol", label: "A symbol", test: (p) => /[^\p{L}\d\s]/u.test(p) },
];

const STRENGTH = ["Too weak", "Weak", "Fair", "Good", "Strong"] as const;

/** 0–4: how many quarters of the rules pass (rounded down), for the meter. */
export function strength(password: string, rules: readonly PasswordRule[]) {
  if (!password || rules.length === 0) return 0;
  const passed = rules.filter((r) => r.test(password)).length;
  return Math.floor((passed / rules.length) * 4);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RuleMark({ met, reduced }: { met: boolean; reduced: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 shrink-0">
      <circle
        cx="8"
        cy="8"
        r="6.25"
        stroke="currentColor"
        strokeWidth="1.25"
        className={cn("transition-opacity duration-(--su-dur-fast) ease-su-standard", met ? "opacity-0" : "opacity-40")}
      />
      <circle
        cx="8"
        cy="8"
        r="7"
        className={cn("fill-su-accent transition-opacity duration-(--su-dur-fast) ease-su-standard", met ? "opacity-100" : "opacity-0")}
      />
      <motion.path
        d="m5 8.25 2 2 4-4.5"
        className="stroke-su-accent-fg"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={reduced ? { pathLength: 1, opacity: met ? 1 : 0 } : { pathLength: met ? 1 : 0, opacity: met ? 1 : 0 }}
        transition={{ duration: met ? dur.base : exitDur(dur.fast), ease: ease.out, ...(reduced && { pathLength: { duration: 0 } }) }}
      />
    </svg>
  );
}

/**
 * Account creation with a password meter that fills segment by segment as the
 * rules below it tick themselves off. Errors appear in lines reserved for
 * them, and the submit button carries the result.
 */
export function SignUp({
  title = "Create your account",
  description,
  onSubmit,
  rules = defaultRules,
  terms,
  footer,
  className,
  ...rest
}: SignUpProps) {
  const { reduced } = useMotionPreference();
  const titleId = useId();
  const meterId = useId();
  const passwordId = useId();
  const errorId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "password" | "terms", string>>>({});
  const [status, setStatus] = useState<ButtonStatus>("idle");
  const [formError, setFormError] = useState("");

  const results = useMemo(() => rules.map((r) => ({ ...r, met: r.test(password) })), [rules, password]);
  const score = strength(password, rules);
  const allMet = results.every((r) => r.met);

  const edited = (field: keyof typeof errors) => {
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
    if (status === "error") setStatus("idle");
    if (formError) setFormError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading" || status === "success") return;
    const found: typeof errors = {};
    if (!name.trim()) found.name = "Enter your name";
    if (!email.trim()) found.email = "Enter your email address";
    else if (!EMAIL.test(email.trim())) found.email = "That doesn't look like an email address";
    if (!allMet) found.password = "Your password needs everything in the list below";
    if (terms && !agreed) found.terms = "Please accept the terms to continue";
    setErrors(found);
    const first = (["name", "email", "password", "terms"] as const).find((f) => found[f]);
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("loading");
    try {
      await onSubmit({ name: name.trim(), email: email.trim(), password });
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setFormError(error instanceof Error && error.message ? error.message : "Something went wrong. Try again.");
    }
  };

  const fill = (i: number) =>
    reduced ? { duration: dur.fast, scaleX: { duration: 0 } } : { ...spring.snappy, delay: i * stagger.tight };

  return (
    <section
      aria-labelledby={titleId}
      className={cn("w-full max-w-sm rounded-su-xl border border-su-border bg-su-surface p-6 shadow-su-sm sm:p-8", className)}
      {...rest}
    >
      <h2 id={titleId} className="text-2xl font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      {description && <p className="mt-1.5 text-sm text-su-muted">{description}</p>}

      <form noValidate onSubmit={submit} className="mt-6 flex flex-col gap-1">
        <TextField
          label="Name"
          name="name"
          autoComplete="name"
          value={name}
          error={errors.name}
          onChange={(e) => {
            setName(e.target.value);
            edited("name");
          }}
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value);
            edited("email");
          }}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          id={passwordId}
          // TextField's own message id, plus the meter and checklist.
          aria-describedby={`${passwordId}-message ${meterId}`}
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            edited("password");
          }}
        />

        <div id={meterId} className="-mt-1 mb-4">
          <div className="flex items-center gap-3">
            <div aria-hidden className="grid flex-1 grid-cols-4 gap-1.5" data-strength={score}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-1 overflow-hidden rounded-full bg-su-border">
                  <motion.div
                    data-meter-segment=""
                    className={cn(
                      "h-full w-full origin-left rounded-full transition-colors duration-(--su-dur-fast) ease-su-standard rtl:origin-right",
                      score === 4 ? "bg-su-accent" : score <= 1 ? "bg-su-muted" : "bg-su-fg",
                    )}
                    initial={false}
                    // Reduced motion: full width at once (the first render may have set scaleX 0), fade only.
                    animate={reduced ? { scaleX: 1, opacity: i < score ? 1 : 0 } : { scaleX: i < score ? 1 : 0, opacity: 1 }}
                    transition={fill(i < score ? i : 3 - i)}
                  />
                </div>
              ))}
            </div>
            <span className="relative h-4 w-14 text-end text-xs font-medium">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={password ? score : "empty"}
                  data-strength-label=""
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: dur.fast, ease: ease.out } }}
                  exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                >
                  {password ? STRENGTH[score] : ""}
                </motion.span>
              </AnimatePresence>
            </span>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
            {results.map((r) => (
              <li
                key={r.id}
                data-rule={r.id}
                data-met={r.met ? "" : undefined}
                className={cn(
                  "flex items-center gap-2 transition-colors duration-(--su-dur-fast) ease-su-standard",
                  r.met ? "text-su-fg" : "text-su-muted",
                )}
              >
                <RuleMark met={r.met} reduced={reduced} />
                <span>
                  <span className="sr-only">{r.met ? "Done: " : "Needed: "}</span>
                  {r.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {terms && (
          <div className="mb-3">
            <label className="-ms-1 flex min-h-11 cursor-pointer items-center gap-2 ps-1 text-sm">
              <Checkbox
                name="terms"
                checked={agreed}
                aria-invalid={errors.terms ? true : undefined}
                onCheckedChange={(v) => {
                  setAgreed(v);
                  edited("terms");
                }}
              />
              <span className="[&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4">{terms}</span>
            </label>
            <div className="relative min-h-5 text-xs">
              <AnimatePresence initial={false}>
                {errors.terms && (
                  <motion.p
                    role="alert"
                    className="font-medium"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: -distance.charRise }}
                    animate={{ opacity: 1, y: 0, transition: { duration: dur.fast, ease: ease.out } }}
                    exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
                  >
                    {errors.terms}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        <StatusButton
          type="submit"
          status={status}
          labels={{ idle: "Create account", loading: "Creating account", success: "Account created", error: "Try again" }}
          className="w-full"
        />
        <div className="relative mt-2 min-h-5 text-center text-sm">
          <AnimatePresence initial={false} mode="popLayout">
            {formError && (
              <motion.p
                key={formError}
                id={errorId}
                role="alert"
                data-sign-up-error=""
                className="font-medium"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: -distance.charRise }}
                animate={{ opacity: 1, y: 0, transition: { duration: dur.fast, ease: ease.out } }}
                exit={{ opacity: 0, transition: { duration: exitDur(dur.fast) } }}
              >
                {formError}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </form>
      {footer && <div className="mt-4 border-t border-su-border pt-5 text-center text-sm text-su-muted">{footer}</div>}
    </section>
  );
}
