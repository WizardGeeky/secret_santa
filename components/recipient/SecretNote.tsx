"use client";

import { motion } from "framer-motion";
import { Sparkles, Snowflake } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface SecretNoteProps {
  recipientName: string;
  note: string;
  signature?: string;
  onRevealNext: () => void;
  ctaLabel?: string;
}

/**
 * Realistic cream stationery handwritten letter with Christmas stamp & wax accent.
 */
export function SecretNote({
  recipientName,
  note,
  signature,
  onRevealNext,
  ctaLabel = "Reveal My Secret Santa",
}: SecretNoteProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -24, scale: 0.97 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-2xl"
    >
      <article className="cream-paper relative overflow-hidden rounded-[1.5rem] px-5 py-8 sm:rounded-[1.75rem] sm:px-12 sm:py-12">
        {/* Delicate double gold stationery frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[1.35rem] border border-amber-800/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-[1.2rem] border border-dashed border-amber-800/15"
        />

        {/* Christmas stamp + postmark */}
        <div className="relative z-10 flex items-start justify-between gap-4 border-b border-amber-900/15 pb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-900/60">
              North Pole Special Post · 2026
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Hey {recipientName}!
            </h2>
          </div>

          <div
            aria-hidden="true"
            className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-sm border-2 border-dashed border-crimson/55 bg-white/75 text-crimson shadow-sm rotate-3"
          >
            <Snowflake className="h-5 w-5 text-crimson" strokeWidth={1.7} />
            <span className="mt-1 text-[8px] font-bold uppercase tracking-widest text-ink/80">
              DEC 25
            </span>
            <span className="text-[7px] font-medium text-amber-900/70">
              2026
            </span>
          </div>
        </div>

        {/* Handwritten letter body */}
        <div className="ruled-letter relative z-10 mt-6 min-h-[160px] py-2">
          <p className="whitespace-pre-wrap break-words font-handwriting text-[22px] leading-[34px] text-ink/92 sm:text-[28px] sm:leading-[38px]">
            {note}
          </p>
        </div>

        {/* Closing signature + decorative wax mark */}
        <div className="relative z-10 mt-8 flex items-end justify-between gap-4 pt-2">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-amber-900/55">
              With love,
            </p>
            <p className="mt-1 font-handwriting text-3xl font-semibold text-crimson">
              {signature?.trim() ? signature : "Your Secret Santa"}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="wax-seal flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-champagne-gold/45"
          >
            <Sparkles className="h-5 w-5 text-champagne-gold" />
          </div>
        </div>
      </article>

      <div className="mt-8 flex justify-center">
        <Button variant="primary" size="lg" onClick={onRevealNext}>
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          <span>{ctaLabel}</span>
        </Button>
      </div>
    </motion.div>
  );
}
