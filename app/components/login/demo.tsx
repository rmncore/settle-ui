"use client";

import { Login } from "@/components/login";

/** Demo account: any email works with the password "fieldwork". */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function LoginDemo({ compact = false }: { compact?: boolean }) {
  return (
    <Login
      title="Welcome back"
      description={compact ? undefined : "Sign in to Fieldwork. Try the password “fieldwork”."}
      forgotHref="#forgot"
      remember={!compact}
      onSubmit={async ({ password }) => {
        await wait(1100);
        if (password !== "fieldwork") throw new Error("That email and password don't match.");
      }}
      footer={
        compact ? undefined : (
          <>
            New to Fieldwork?{" "}
            <a href="/components/sign-up" className="font-medium text-su-fg underline-offset-4 hover:underline">
              Create an account
            </a>
          </>
        )
      }
    />
  );
}
