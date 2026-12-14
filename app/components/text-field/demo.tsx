"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { cn } from "@/lib/cn";

type Errors = Partial<Record<"name" | "email" | "password", string>>;

function validate(data: FormData): Errors {
  const errors: Errors = {};
  if (!String(data.get("name") ?? "").trim()) errors.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(String(data.get("email") ?? ""))) errors.email = "Enter a valid email address.";
  if (String(data.get("password") ?? "").length < 8) errors.password = "Use at least 8 characters.";
  return errors;
}

export function TextFieldDemo({ compact = false }: { compact?: boolean }) {
  const [errors, setErrors] = useState<Errors>({});
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate(new FormData(event.currentTarget));
    setErrors(next);
    setDone(Object.keys(next).length === 0);
  };

  return (
    <form noValidate onSubmit={onSubmit} className={cn("flex w-full flex-col gap-1", compact ? "max-w-xs" : "max-w-sm")}>
      {!compact && <h2 className="mb-4 text-2xl font-semibold tracking-tight">Create your account</h2>}
      {!compact && <TextField name="name" label="Full name" autoComplete="name" error={errors.name} />}
      <TextField name="email" type="email" label="Email" autoComplete="email" description="We'll send your receipt here." error={errors.email} />
      <TextField
        name="password"
        type={show ? "text" : "password"}
        label="Password"
        autoComplete="new-password"
        description="At least 8 characters."
        error={errors.password}
        trailing={
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-pressed={show}
            className="min-h-9 cursor-pointer rounded-su-sm px-2 text-xs font-medium text-su-muted outline-none hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
          >
            {show ? "Hide" : "Show"}
          </button>
        }
      />
      <Button type="submit" variant="primary" className="mt-2 w-full">
        {done ? "Account created" : "Continue"}
      </Button>
    </form>
  );
}
