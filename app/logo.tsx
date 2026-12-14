/** Monochrome mark: three strokes in the current text colour, stepping in weight. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 32" aria-hidden className={className} fill="currentColor">
      <path d="M0 27 10 5h7L7 27z" opacity={0.35} />
      <path d="M10 27 20 5h7L17 27z" opacity={0.65} />
      <path d="M20 27 30 5h1a4 4 0 0 1 3.6 5.7L27 27z" />
    </svg>
  );
}
