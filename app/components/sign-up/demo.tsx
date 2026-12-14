"use client";

import { SignUp } from "@/components/sign-up";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function SignUpDemo({ compact = false }: { compact?: boolean }) {
  return (
    <SignUp
      title={compact ? "Create account" : "Create your account"}
      description={compact ? undefined : "Free for 14 days. No card needed."}
      onSubmit={async ({ email }) => {
        await wait(1200);
        if (email.endsWith("@example.com")) throw new Error("An account with this email already exists.");
      }}
      terms={
        compact ? undefined : (
          <>
            I agree to the <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>
          </>
        )
      }
      footer={
        compact ? undefined : (
          <>
            Already have an account?{" "}
            <a href="/components/login" className="font-medium text-su-fg underline-offset-4 hover:underline">
              Sign in
            </a>
          </>
        )
      }
    />
  );
}
