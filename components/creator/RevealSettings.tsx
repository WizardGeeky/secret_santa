"use client";

import { CalendarClock, Grid3X3, RotateCcw, Sparkles } from "lucide-react";
import type { FragmentGridSize } from "@/types/surprise";

interface RevealSettingsProps {
  revealTitle: string;
  revealMessage: string;
  preRevealMessage: string;
  allowReplay: boolean;
  gridSize: FragmentGridSize;
  expiresAt: string;
  errors: {
    revealTitle?: string;
    revealMessage?: string;
    expiresAt?: string;
  };
  onChange: (
    field:
      | "revealTitle"
      | "revealMessage"
      | "preRevealMessage"
      | "allowReplay"
      | "gridSize"
      | "expiresAt",
    value: string | boolean | FragmentGridSize
  ) => void;
}

const GRID_CHOICES: { size: FragmentGridSize; label: string; desc: string }[] = [
  { size: 10, label: "10 × 10", desc: "100 tiles · Soft & quick" },
  { size: 12, label: "12 × 12", desc: "144 tiles · Balanced magic" },
  { size: 15, label: "15 × 15", desc: "225 tiles · Fine cinematic" },
];

export function RevealSettings({
  revealTitle,
  revealMessage,
  preRevealMessage,
  allowReplay,
  gridSize,
  expiresAt,
  errors,
  onChange,
}: RevealSettingsProps) {
  const tomorrowIso = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  })();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-snow sm:text-3xl">
          Customize the Big Reveal
        </h2>
        <p className="mt-2 text-sm text-lavender/78">
          Craft the headline and Christmas wishes revealed once the photograph
          finishes reconstructing.
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="revealTitle"
            className="flex items-center gap-2 text-sm font-medium text-lavender-soft"
          >
            <Sparkles className="h-4 w-4 text-champagne-gold" aria-hidden="true" />
            <span>Final Reveal Headline</span>
            <span className="text-christmas-orange">*</span>
          </label>
          <input
            id="revealTitle"
            type="text"
            maxLength={90}
            value={revealTitle}
            onChange={(e) => onChange("revealTitle", e.target.value)}
            placeholder="Surprise! It's Your Secret Santa!"
            className="w-full rounded-2xl border border-lavender/25 bg-abyss/55 px-4 py-3 text-base text-snow placeholder:text-lavender/40 focus:border-champagne-gold/70 focus:outline-none"
          />
          {errors.revealTitle && (
            <p role="alert" className="text-xs text-christmas-orange">
              {errors.revealTitle}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="revealMessage"
              className="text-sm font-medium text-lavender-soft"
            >
              Personalized Christmas Wishes{" "}
              <span className="text-christmas-orange">*</span>
            </label>
            <span className="text-xs tabular-nums text-lavender/55">
              {revealMessage.length} / 500
            </span>
          </div>
          <textarea
            id="revealMessage"
            rows={4}
            maxLength={500}
            value={revealMessage}
            onChange={(e) => onChange("revealMessage", e.target.value)}
            placeholder="Wishing you a joyful, peaceful Christmas filled with light and laughter!"
            className="w-full resize-y rounded-2xl border border-lavender/25 bg-abyss/55 px-4 py-3 text-sm leading-relaxed text-snow placeholder:text-lavender/40 focus:border-champagne-gold/70 focus:outline-none sm:text-base"
          />
          {errors.revealMessage && (
            <p role="alert" className="text-xs text-christmas-orange">
              {errors.revealMessage}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="preRevealMessage"
              className="text-sm font-medium text-lavender-soft"
            >
              Teaser Before Photo Reveal{" "}
              <span className="text-xs font-normal text-lavender/55">
                (optional)
              </span>
            </label>
            <span className="text-xs tabular-nums text-lavender/55">
              {preRevealMessage.length} / 160
            </span>
          </div>
          <input
            id="preRevealMessage"
            type="text"
            maxLength={160}
            value={preRevealMessage}
            onChange={(e) => onChange("preRevealMessage", e.target.value)}
            placeholder="A little Christmas magic is waiting just behind the next tap..."
            className="w-full rounded-2xl border border-lavender/25 bg-abyss/55 px-4 py-2.5 text-sm text-snow placeholder:text-lavender/40 focus:border-champagne-gold/70 focus:outline-none"
          />
        </div>

        {/* Fragment density */}
        <div className="space-y-2.5 pt-1">
          <p className="flex items-center gap-2 text-sm font-medium text-lavender-soft">
            <Grid3X3 className="h-4 w-4 text-champagne-gold" aria-hidden="true" />
            <span>Photo Fragment Density</span>
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {GRID_CHOICES.map((choice) => {
              const selected = gridSize === choice.size;
              return (
                <button
                  key={choice.size}
                  type="button"
                  onClick={() => onChange("gridSize", choice.size)}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-champagne-gold/70 bg-champagne-gold/15 shadow-[0_0_24px_-12px_rgba(234,203,131,0.5)]"
                      : "border-lavender/20 bg-abyss/40 hover:border-lavender/45"
                  }`}
                >
                  <p
                    className={`font-serif text-lg font-semibold ${
                      selected ? "text-champagne-gold" : "text-snow"
                    }`}
                  >
                    {choice.label}
                  </p>
                  <p className="mt-1 text-xs text-lavender/70">{choice.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Replay toggle & expiry */}
        <div className="grid gap-4 pt-2 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-lavender/20 bg-abyss/40 p-4">
            <div className="space-y-1">
              <span className="flex items-center gap-2 text-sm font-medium text-snow">
                <RotateCcw className="h-4 w-4 text-christmas-orange" aria-hidden="true" />
                Allow Animation Replay
              </span>
              <span className="block text-xs text-lavender/68">
                Shows &ldquo;Replay the Magic&rdquo; after the celebration.
              </span>
            </div>
            <input
              type="checkbox"
              checked={allowReplay}
              onChange={(e) => onChange("allowReplay", e.target.checked)}
              className="mt-1 h-5 w-5 rounded accent-[#F47B32] cursor-pointer"
            />
          </label>

          <div className="space-y-2 rounded-2xl border border-lavender/20 bg-abyss/40 p-4">
            <label
              htmlFor="expiresAt"
              className="flex items-center gap-2 text-sm font-medium text-snow"
            >
              <CalendarClock
                className="h-4 w-4 text-champagne-gold"
                aria-hidden="true"
              />
              <span>Optional Expiry Date</span>
            </label>
            <input
              id="expiresAt"
              type="date"
              min={tomorrowIso}
              value={expiresAt}
              onChange={(e) => onChange("expiresAt", e.target.value)}
              className="w-full rounded-xl border border-lavender/25 bg-deep/80 px-3 py-2 text-sm text-snow focus:border-champagne-gold/70 focus:outline-none"
            />
            {errors.expiresAt && (
              <p role="alert" className="text-xs text-christmas-orange">
                {errors.expiresAt}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
