"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ComponentPropsWithoutRef, type FormEvent, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { distance, dur, ease, exitDur } from "@/lib/motion/tokens";
import { Checkbox } from "../checkbox";
import { StatusButton, type ButtonStatus } from "../status-button";
import { TextField, type TextFieldProps } from "../text-field";

/* ------------------------------------------------------------------------------------------------
 * PasswordField: a TextField with a show/hide toggle. Shared by Login and SignUp.
 * ----------------------------------------------------------------------------------------------*/

export interface PasswordFieldProps extends Omit<TextFieldProps, "type" | "trailing"> {
  ref?: Ref<HTMLInputElement>;
}

const EyeIcon = ({ crossed }: { crossed: boolean }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
    <path
      d="M1.75 8s2.25-4.25 6.25-4.25S14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8Z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <circle cx="8" cy="8" r="1.9" stroke="currentColor" strokeWidth="1.4" />
    {crossed && <path d="m2.5 13.5 11-11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
  </svg>
);

/** A password input whose toggle reveals the text in place. The caret and selection stay put. */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          aria-pressed={visible}
          aria-label="Show password"
          onClick={() => setVisible(!visible)}
          className={cn(
            "grid size-9 cursor-pointer place-items-center rounded-full text-su-muted outline-none",
            "transition-colors duration-(--su-dur-fast) ease-su-standard pointer-fine:hover:bg-su-border pointer-fine:hover:text-su-fg",
            "focus-visible:ring-2 focus-visible:ring-su-accent",
          )}
        >
          <EyeIcon crossed={visible} />
        </button>
      }
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * Login
 * ----------------------------------------------------------------------------------------------*/

export interface LoginValues {
  email: string;
  password: string;
  remember: boolean;
}

export interface LoginProps extends Omit<ComponentPropsWithoutRef<"section">, "title" | "onSubmit"> {
  /** Heading. Default "Sign in". */
  title?: ReactNode;
  /** Line under the heading. */
  description?: ReactNode;
  /**
   * Called with the values once they pass basic checks. Resolve to sign in; throw (or reject) with
   * an `Error` whose message is shown under the button, e.g. "That email and password don't match".
   */
  onSubmit: (values: LoginValues) => Promise<void> | void;
  /** Link for "Forgot password?". Omit to hide it. */
  forgotHref?: string;
  /** Shown under the form, e.g. "New here? Create an account". */
  footer?: ReactNode;
  /** Show "Keep me signed in". Default true. */
  remember?: boolean;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Field-level problems, or an empty object when the values can be sent. */
export function validateLogin(values: Pick<LoginValues, "email" | "password">) {
  const errors: { email?: string; password?: string } = {};
  if (!values.email.trim()) errors.email = "Enter your email address";
  else if (!EMAIL.test(values.email.trim())) errors.email = "That doesn't look like an email address";
  if (!values.password) errors.password = "Enter your password";
  return errors;
}

/**
 * A sign-in form whose one button tells the story: it rolls to "Signing in",
 * then to a drawn tick, or shakes once and says what went wrong in a line
 * reserved beneath it, so the form never shifts. Editing clears the error.
 */
export function Login({
  title = "Sign in",
  description,
  onSubmit,
  forgotHref,
  footer,
  remember: showRemember = true,
  className,
  ...rest
}: LoginProps) {
  const { reduced } = useMotionPreference();
  const titleId = useId();
  const errorId = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [status, setStatus] = useState<ButtonStatus>("idle");
  const [formError, setFormError] = useState("");

  const edited = () => {
    if (status === "error") setStatus("idle");
    if (formError) setFormError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading" || status === "success") return;
    const found = validateLogin({ email, password });
    setErrors(found);
    if (found.email || found.password) {
      const form = event.currentTarget;
      form.querySelector<HTMLInputElement>(found.email ? 'input[name="email"]' : 'input[name="password"]')?.focus();
      return;
    }
    setStatus("loading");
    setFormError("");
    try {
      await onSubmit({ email: email.trim(), password, remember });
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setFormError(error instanceof Error && error.message ? error.message : "Something went wrong. Try again.");
    }
  };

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

      <form noValidate onSubmit={submit} aria-describedby={formError ? errorId : undefined} className="mt-6 flex flex-col gap-1">
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors({ ...errors, email: undefined });
            edited();
          }}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors({ ...errors, password: undefined });
            edited();
          }}
        />
        <div className="-mt-1 mb-3 flex items-center justify-between gap-3 text-sm">
          {showRemember ? (
            <label className="-ms-1 inline-flex min-h-11 cursor-pointer items-center gap-2 ps-1">
              <Checkbox checked={remember} onCheckedChange={setRemember} />
              Keep me signed in
            </label>
          ) : (
            <span />
          )}
          {forgotHref && (
            <a
              href={forgotHref}
              className="inline-flex min-h-11 items-center rounded-su-sm font-medium text-su-fg underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-su-accent"
            >
              Forgot password?
            </a>
          )}
        </div>
        <StatusButton
          type="submit"
          status={status}
          labels={{ idle: "Sign in", loading: "Signing in", success: "Signed in", error: "Try again" }}
          className="w-full"
        />
        {/* Reserved line: the reason appears without moving anything. */}
        <div className="relative mt-2 min-h-5 text-center text-sm">
          <AnimatePresence initial={false} mode="popLayout">
            {formError && (
              <motion.p
                key={formError}
                id={errorId}
                role="alert"
                data-login-error=""
                className="font-medium text-su-fg"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: -distance.charRise }}
                animate={{ opacity: 1, y: 0, transition: { duration: dur.fast, ease: ease.out } }}
                exit={{ opacity: 0, transition: { duration: exitDur(dur.fast), ease: ease.out } }}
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
