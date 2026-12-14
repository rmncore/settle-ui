"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { useMotionPreference } from "@/lib/motion/use-motion-preference";
import { dur, ease, scale, spring } from "@/lib/motion/tokens";

export interface RollingNumberProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** The number to display. */
  value: number;
  /** Options for `Intl.NumberFormat`, e.g. `{ style: "currency", currency: "USD" }`. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale. Defaults to the runtime locale; pass one for SSR-stable output. */
  locale?: string;
}

type Glyph =
  | { kind: "digit"; key: string; digit: number }
  | { kind: "symbol"; key: string; char: string };

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/**
 * Split a formatted number into glyphs keyed by place from the right, so a
 * column keeps its identity (and its DOM node) when digits are added or removed.
 */
export function toGlyphs(parts: Intl.NumberFormatPart[]): Glyph[] {
  const chars: { char: string; type: Intl.NumberFormatPart["type"] }[] = [];
  for (const part of parts) for (const char of part.value) chars.push({ char, type: part.type });

  const decimalIndex = chars.findIndex((c) => c.type === "decimal");
  const pivot = decimalIndex === -1 ? chars.length : decimalIndex;

  return chars.map(({ char, type }, i) => {
    // Integer side counts from the decimal point leftwards; fraction side rightwards.
    const place = i < pivot ? `i${pivot - i}` : `f${i - pivot}`;
    const digit = char >= "0" && char <= "9" ? Number(char) : null;
    if (digit !== null && (type === "integer" || type === "fraction")) {
      return { kind: "digit", key: `d-${place}`, digit };
    }
    return { kind: "symbol", key: `s-${type}-${place}`, char };
  });
}

/**
 * A formatted number whose changed digits roll to their new value.
 * Screen readers get the final formatted value once.
 */
export function RollingNumber({ value, format, locale, className, ...rest }: RollingNumberProps) {
  const { reduced } = useMotionPreference();
  const formatter = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const formatted = formatter.format(value);
  const glyphs = useMemo(() => toGlyphs(formatter.formatToParts(value)), [formatter, value]);

  return (
    <span className={cn("relative inline-flex whitespace-nowrap tabular-nums", className)} {...rest}>
      <span className="sr-only">{formatted}</span>
      {/* Distinct keys: both branches share a span > AnimatePresence shape, and without them React
          would reuse the presence and let the old branch's glyphs "exit" for a few hundred ms. */}
      {reduced ? (
        <span key="static" aria-hidden className="inline-grid">
          <AnimatePresence initial={false}>
            <motion.span
              key={formatted}
              data-rolling-static=""
              className="col-start-1 row-start-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: dur.fast, ease: ease.out }}
            >
              {formatted}
            </motion.span>
          </AnimatePresence>
        </span>
      ) : (
        <span key="rolling" aria-hidden data-rolling-visual="" className="inline-flex">
          <AnimatePresence initial={false} mode="popLayout">
            {glyphs.map((glyph) =>
              glyph.kind === "digit" ? (
                <DigitColumn key={glyph.key} digit={glyph.digit} />
              ) : (
                <motion.span
                  key={glyph.key}
                  layout="position"
                  className="inline-block whitespace-pre"
                  initial={{ opacity: 0, scale: scale.enter }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: scale.enter }}
                  transition={spring.snappy}
                >
                  {glyph.char}
                </motion.span>
              ),
            )}
          </AnimatePresence>
        </span>
      )}
    </span>
  );
}

function DigitColumn({ digit }: { digit: number }) {
  return (
    <motion.span
      layout="position"
      data-digit-column=""
      data-digit={digit}
      className="relative inline-block h-[1lh] overflow-hidden"
      initial={{ opacity: 0, y: "35%" }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: "-35%" }}
      transition={spring.snappy}
    >
      {/* Sizer keeps the column one tabular digit wide. */}
      <span className="invisible">0</span>
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={spring.snappy}
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1lh] text-center">
            {d}
          </span>
        ))}
      </motion.span>
    </motion.span>
  );
}
