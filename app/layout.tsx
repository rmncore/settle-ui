import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";
import { GitHubLink } from "./github-link";
import { HydrationMarker } from "./hydration-marker";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme";

import { themeScript } from "./theme-init";
import { Search } from "./search";

export const metadata: Metadata = {
  title: { default: "settle-ui", template: "%s · settle-ui" },
  description: "Motion components for React that feel hand-made.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfbfc" },
    { media: "(prefers-color-scheme: dark)", color: "#141416" },
  ],
};

const navLink =
  "hidden min-h-11 items-center rounded-full px-3 text-sm text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent sm:inline-flex";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The theme script sets data-theme before hydration, so React must not warn about it.
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-svh bg-su-bg text-su-fg">
        <header className="sticky top-0 z-40 border-b border-su-border bg-su-bg/80 backdrop-blur-[20px] backdrop-saturate-[1.4]">
          <div className="mx-auto flex h-17 max-w-6xl items-center gap-2 px-6">
            <Link
              href="/"
              className="-mx-2 flex min-h-11 items-center gap-2 rounded-su-sm px-2 text-[20px] font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-su-accent"
            >
              <Logo className="size-8" />
              settle-ui
            </Link>
            <nav aria-label="Site" className="ml-5 flex items-center gap-1">
              <Link href="/components" className={navLink}>
                Components
              </Link>
              <Link href="/#principles" className={navLink}>
                Principles
              </Link>
            </nav>
            <Search />
            <GitHubLink />
            <ThemeToggle />
          </div>
        </header>
        {children}
        <HydrationMarker />
      </body>
    </html>
  );
}
