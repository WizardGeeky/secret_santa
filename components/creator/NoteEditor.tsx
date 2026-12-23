"use client";

import { useEffect, useRef } from "react";
import { Feather, Snowflake, Sparkles } from "lucide-react";

interface NoteEditorProps {
  recipientName: string;
  note: string;
  signature: string;
  errors: {
    note?: string;
    signature?: string;
  };
  onChange: (field: "note" | "signature", value: string) => void;
}

const MAX_NOTE_LENGTH = 1200;

const NOTE_STARTERS = [
  {
    label: "Warm & heartfelt",
    text: "This Christmas, someone has a little surprise waiting for you.\n\nYou've made someone's journey brighter this year, and it's finally time to discover who has been thinking about you.\n\nAre you ready?",
  },
  {
    label: "Playful & mysterious",
    text: "Ho ho ho! I've been keeping a little secret all December.\n\nOne tiny clue: I always notice your smile when things get busy. Unwrap the next screen to uncover who your Secret Santa really is!",
  },
  {
    label: "Short & sweet",
    text: "Wishing you cozy lights, quiet laughter, and a Christmas full of warmth. Tap below — a special memory is waiting for you.",
  },
];

export function NoteEditor({
  recipientName,
  note,
  signature,
  errors,
  onChange,
}: NoteEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const remaining = MAX_NOTE_LENGTH - note.length;
  const nearLimit = remaining < 120;

  // Auto-grow textarea height so there is never an internal scrollbar
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(196, el.scrollHeight)}px`;
  }, [note]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-snow sm:text-3xl">
          Write Your Secret Letter
        </h2>
        <p className="mt-2 text-sm text-lavender/78">
          Your words appear on cream stationery inside the sealed crimson
          envelope. Avoid giving your name away too early!
        </p>
      </div>

      {/* Prompt starters */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-lavender/60">Try a starter:</span>
        {NOTE_STARTERS.map((starter) => (
          <button
            key={starter.label}
            type="button"
            onClick={() => onChange("note", starter.text)}
            className="rounded-full border border-lavender/25 bg-white/[0.04] px-3 py-1 text-xs text-lavender-soft transition-colors hover:border-champagne-gold/50 hover:text-champagne-gold cursor-pointer"
          >
            {starter.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor column */}
        <div className="space-y-4 lg:col-span-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="secretNote"
                className="flex items-center gap-2 text-sm font-medium text-lavender-soft"
              >
                <Feather className="h-4 w-4 text-champagne-gold" aria-hidden="true" />
                <span>Personalized Message</span>
                <span className="text-christmas-orange">*</span>
              </label>
              <span
                className={`text-xs tabular-nums ${
                  nearLimit ? "text-christmas-orange" : "text-lavender/55"
                }`}
              >
                {note.length} / {MAX_NOTE_LENGTH}
              </span>
            </div>
            <textarea
              ref={textareaRef}
              id="secretNote"
              rows={7}
              maxLength={MAX_NOTE_LENGTH}
              value={note}
              onChange={(e) => onChange("note", e.target.value)}
              placeholder="Write something heartfelt that will make them smile..."
              aria-invalid={Boolean(errors.note)}
              className="no-scrollbar w-full resize-none overflow-hidden rounded-2xl border border-lavender/25 bg-abyss/55 px-4 py-3.5 text-sm leading-relaxed text-snow placeholder:text-lavender/40 transition-colors focus:border-champagne-gold/70 focus:outline-none sm:text-base"
            />
            {errors.note && (
              <p role="alert" className="text-xs text-christmas-orange">
                {errors.note}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="letterSignature"
              className="text-sm font-medium text-lavender-soft"
            >
              Letter Closing Signature{" "}
              <span className="text-xs font-normal text-lavender/55">
                (optional — keep it mysterious!)
              </span>
            </label>
            <input
              id="letterSignature"
              type="text"
              maxLength={80}
              value={signature}
              onChange={(e) => onChange("signature", e.target.value)}
              placeholder="Your Secret Santa"
              className="w-full rounded-2xl border border-lavender/25 bg-abyss/55 px-4 py-2.5 text-sm text-snow placeholder:text-lavender/40 focus:border-champagne-gold/70 focus:outline-none"
            />
            {errors.signature && (
              <p role="alert" className="text-xs text-christmas-orange">
                {errors.signature}
              </p>
            )}
          </div>
        </div>

        {/* Live handwritten stationery preview */}
        <div className="lg:col-span-6">
          <p className="mb-2 text-[11px] uppercase tracking-[0.22em] text-champagne-gold/80">
            Live Handwritten Preview
          </p>
          <div className="cream-paper relative overflow-hidden rounded-2xl px-4 py-6 sm:px-6 sm:py-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-xl border border-amber-800/18"
            />

            <div className="relative z-10 flex items-start justify-between gap-3 border-b border-amber-900/15 pb-3">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-amber-900/60">
                  North Pole Special Post
                </p>
                <p className="font-serif text-lg font-semibold text-ink">
                  Hey {recipientName.trim() || "Friend"}!
                </p>
              </div>
              <div
                aria-hidden="true"
                className="flex h-11 w-9 shrink-0 flex-col items-center justify-center rounded-sm border border-dashed border-crimson/55 bg-white/80 text-crimson rotate-3"
              >
                <Snowflake className="h-3.5 w-3.5" />
                <span className="text-[6px] font-bold uppercase text-ink/80">
                  DEC 25
                </span>
              </div>
            </div>

            <div className="ruled-letter relative z-10 mt-4 min-h-[180px]">
              <p className="whitespace-pre-wrap break-words font-handwriting text-xl leading-[34px] text-ink/90">
                {note.trim() ||
                  "Start typing your secret Christmas note on the left to watch it appear on cream stationery..."}
              </p>
            </div>

            <div className="relative z-10 mt-5 flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-amber-900/55">
                  With love,
                </p>
                <p className="font-handwriting text-2xl font-semibold text-crimson">
                  {signature.trim() || "Your Secret Santa"}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="wax-seal flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-champagne-gold/40"
              >
                <Sparkles className="h-4 w-4 text-champagne-gold" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
