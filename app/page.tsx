import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getEntry, registry, type ComponentSlug } from "@/registry";
import { ArtGalleryDemo } from "./components/art-gallery/demo";
import { BarChartDemo } from "./components/bar-chart/demo";
import { CheckboxDemo } from "./components/checkbox/demo";
import { DockDemo } from "./components/dock/demo";
import { DragToConfirmDemo } from "./components/drag-to-confirm/demo";
import { HoverImageDemo } from "./components/hover-image/demo";
import { MorphingDialogDemo } from "./components/morphing-dialog/demo";
import { RotaryDialDemo } from "./components/rotary-dial/demo";
import { SwipeStackDemo } from "./components/swipe-stack/demo";
import { SwitchDemo } from "./components/switch/demo";
import { TooltipDemo } from "./components/tooltip/demo";
import { VelocityMarqueeDemo } from "./components/velocity-marquee/demo";
import { DeferredPreview } from "./deferred-preview";
import { REPO_URL } from "./github-link";
import { Hero } from "./hero";
import { Logo } from "./logo";

/**
 * A short, edited selection. Spans are on a 12-column grid so rows have
 * different rhythms; `hint` tells the visitor what to do with their hand.
 */
const FEATURED: { slug: ComponentSlug; hint: string; span: string; demo: ReactNode }[] = [
  { slug: "art-gallery", hint: "Open a print, drag it back", span: "md:col-span-7", demo: <ArtGalleryDemo compact /> },
  { slug: "swipe-stack", hint: "Fling a card", span: "md:col-span-5", demo: <SwipeStackDemo /> },
  { slug: "velocity-marquee", hint: "Scroll fast", span: "md:col-span-12", demo: <VelocityMarqueeDemo compact /> },
  { slug: "dock", hint: "Sweep across it", span: "md:col-span-4", demo: <DockDemo /> },
  { slug: "rotary-dial", hint: "Spin and let go", span: "md:col-span-4", demo: <RotaryDialDemo compact /> },
  { slug: "morphing-dialog", hint: "Open, then press Escape", span: "md:col-span-4", demo: <MorphingDialogDemo /> },
  { slug: "hover-image", hint: "Move down the list", span: "md:col-span-5", demo: <HoverImageDemo compact /> },
  { slug: "bar-chart", hint: "Hover or arrow through bars", span: "md:col-span-7", demo: <BarChartDemo /> },
];

const PRINCIPLES: { title: string; body: string; hint: string; demo: ReactNode }[] = [
  {
    title: "Interruptible",
    body: "Change your mind mid-animation and it carries on from where it is. Nothing restarts from zero.",
    hint: "Toggle it quickly",
    demo: <SwitchDemo compact />,
  },
  {
    title: "Driven by your hand",
    body: "Velocity and distance decide what happens next. Timers are the last resort.",
    hint: "Drag, or fling and let go",
    demo: <DragToConfirmDemo compact />,
  },
  {
    title: "Quiet by default",
    body: "Neutral surfaces, one accent, hairline borders. Things grow from where they belong.",
    hint: "Hover or focus a button",
    demo: <TooltipDemo compact />,
  },
  {
    title: "Accessible to the edges",
    body: "Keyboard paths, screen-reader text and a reduced-motion version that looks intended.",
    hint: "Tab to it, press Space",
    demo: <CheckboxDemo compact />,
  },
];

function Featured({ slug, hint, span, demo }: (typeof FEATURED)[number]) {
  const entry = getEntry(slug);
  return (
    <article aria-label={entry.name} className={cn("flex flex-col gap-4", span)}>
      <div className="relative flex min-h-[22rem] flex-1 items-center justify-center overflow-hidden rounded-su-xl border border-su-border bg-su-surface p-8">
        <DeferredPreview>{demo}</DeferredPreview>
      </div>
      <div className="flex items-baseline justify-between gap-4 px-1">
        <Link
          href={`/components/${slug}`}
          className="rounded-su-sm font-medium outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-su-accent"
        >
          {entry.name}
        </Link>
        <span className="text-sm text-su-muted">{hint}</span>
      </div>
    </article>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-32">
      <Hero />

      <section id="principles" aria-labelledby="principles-heading" className="scroll-mt-24 border-t border-su-border pt-24">
        <h2 id="principles-heading" className="max-w-2xl text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.035em]">
          Four rules, every component.
        </h2>
        <div className="mt-14 grid gap-px overflow-hidden rounded-su-xl border border-su-border bg-su-border sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="flex flex-col bg-su-bg p-8">
              <h3 className="font-medium">{p.title}</h3>
              <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-su-muted">{p.body}</p>
              <div className="flex min-h-48 flex-1 items-center justify-center py-8">
                <DeferredPreview>{p.demo}</DeferredPreview>
              </div>
              <p className="text-xs text-su-muted">{p.hint}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="featured-heading" className="pt-32">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="featured-heading" className="text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.035em]">
            Pick one up.
          </h2>
          <Link
            href="/components"
            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-su-muted outline-none transition-colors duration-(--su-dur-fast) ease-su-standard hover:text-su-fg focus-visible:ring-2 focus-visible:ring-su-accent"
          >
            All {registry.length} components<span aria-hidden className="ms-1">→</span>
          </Link>
        </div>
        <div className="mt-12 grid gap-x-4 gap-y-12 md:grid-cols-12">
          {FEATURED.map((f) => (
            <Featured key={f.slug} {...f} />
          ))}
        </div>
      </section>

      <footer className="mt-32 flex flex-wrap items-center justify-between gap-4 border-t border-su-border pt-8 text-sm text-su-muted">
        <span className="flex items-center gap-2">
          <Logo className="size-4" /> settle-ui. Free and open source. Made by{" "}
          <a
            href="https://x.com/rmncore7"
            target="_blank"
            rel="noreferrer"
            className="text-su-fg underline decoration-su-border underline-offset-4 hover:decoration-su-fg"
          >
            Raman Ransubhe (@rmncore7)
          </a>
        </span>
        <span className="flex items-center gap-6">
          <Link href="/components" className="hover:text-su-fg">
            Browse all components
          </Link>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-su-fg">
            Source on GitHub
          </a>
        </span>
      </footer>
    </main>
  );
}
