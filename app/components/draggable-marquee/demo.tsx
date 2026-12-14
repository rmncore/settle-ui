"use client";

import { DemoImage } from "../demo-image";

import type { ReactNode } from "react";
import { DraggableMarquee } from "@/components/draggable-marquee";

type Cover = "ink" | "paper" | "accent";

interface Book {
  title: string;
  author: string;
  year: number;
  cover: Cover;
  mark?: ReactNode;
  image?: string;
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.25 } as const;

const BOOKS: Book[] = [
  {
    title: "Interaction of Color",
    author: "Josef Albers",
    year: 1963,
    cover: "accent",
    image: "fold",
  },
  {
    title: "Grid Systems in Graphic Design",
    author: "Josef Müller-Brockmann",
    year: 1981,
    cover: "ink",
    mark: (
      <>
        {[8, 30, 52].map((x) => [8, 30, 52].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="20" height="20" {...stroke} />))}
      </>
    ),
  },
  {
    title: "Thinking with Type",
    author: "Ellen Lupton",
    year: 2004,
    cover: "paper",
    mark: (
      <text x="40" y="62" textAnchor="middle" fontSize="64" fontWeight="600" fill="currentColor" letterSpacing="-3">
        Aa
      </text>
    ),
  },
  {
    title: "Envisioning Information",
    author: "Edward Tufte",
    year: 1990,
    cover: "ink",
    mark: <path d="M4 56 L16 48 L26 52 L36 30 L46 38 L56 18 L66 26 L76 12" {...stroke} />,
  },
  {
    title: "The Design of Everyday Things",
    author: "Don Norman",
    year: 1988,
    cover: "paper",
    mark: (
      <>
        <circle cx="40" cy="40" r="28" {...stroke} />
        <path d="M40 12 V40 H62" {...stroke} />
      </>
    ),
  },
  {
    title: "Ways of Seeing",
    author: "John Berger",
    year: 1972,
    cover: "ink",
    mark: (
      <>
        <path d="M6 40 Q40 10 74 40 Q40 70 6 40 Z" {...stroke} />
        <circle cx="40" cy="40" r="10" fill="currentColor" />
      </>
    ),
  },
  {
    title: "The Elements of Typographic Style",
    author: "Robert Bringhurst",
    year: 1992,
    cover: "paper",
    mark: (
      <>
        {[14, 26, 38, 50, 62].map((y, i) => (
          <line key={y} x1="8" x2={i === 4 ? 44 : 72} y1={y} y2={y} {...stroke} />
        ))}
      </>
    ),
  },
];

const coverClass: Record<Cover, string> = {
  ink: "bg-su-fg text-su-bg",
  paper: "border border-su-border bg-su-surface text-su-fg",
  accent: "bg-su-accent text-su-accent-fg",
};

function BookCard({ book, compact }: { book: Book; compact: boolean }) {
  return (
    <figure className={compact ? "w-44 shrink-0" : "w-52 shrink-0 sm:w-56"}>
      <div
        className={`flex aspect-[3/4] flex-col justify-between rounded-su-md p-5 shadow-su-md ${coverClass[book.cover]}`}
      >
        {book.image ? (
          <div className="aspect-[5/4]"><DemoImage name={book.image} /></div>
        ) : (
          <svg viewBox="0 0 80 80" aria-hidden className="size-16 opacity-90">
            {book.mark}
          </svg>
        )}
        <p className="text-lg leading-tight font-semibold tracking-[-0.02em] text-balance">{book.title}</p>
      </div>
      <figcaption className="mt-3 px-0.5 text-sm">
        <span className="block font-medium text-su-fg">{book.author}</span>
        <span className="text-su-muted tabular-nums">{book.year}</span>
      </figcaption>
    </figure>
  );
}

export function DraggableMarqueeDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      {!compact && (
        <header className="px-1">
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">The design shelf</h2>
          <p className="mt-1 text-su-muted">Seven books worth keeping within reach.</p>
        </header>
      )}
      <DraggableMarquee aria-label="The design shelf" className="[--su-marquee-gap:1.25rem]">
        {BOOKS.map((book) => (
          <BookCard key={book.title} book={book} compact={compact} />
        ))}
      </DraggableMarquee>
      {!compact && (
        <p className="text-center text-sm text-su-muted">Grab the shelf and flick it. It keeps your momentum.</p>
      )}
    </div>
  );
}
