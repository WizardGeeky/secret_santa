"use client";

import { Gift, User } from "lucide-react";

interface RecipientFormProps {
  recipientName: string;
  senderName: string;
  errors: {
    recipientName?: string;
    senderName?: string;
  };
  onChange: (field: "recipientName" | "senderName", value: string) => void;
}

export function RecipientForm({
  recipientName,
  senderName,
  errors,
  onChange,
}: RecipientFormProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-snow sm:text-3xl">
          Who Is This Surprise For?
        </h2>
        <p className="mt-2 text-sm text-lavender/78">
          Personalize the envelope address and tell us who will be revealed as
          the Secret Santa when the magic finishes.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="recipientName"
            className="flex items-center gap-2 text-sm font-medium text-lavender-soft"
          >
            <User className="h-4 w-4 text-champagne-gold" aria-hidden="true" />
            <span>Recipient&apos;s Name</span>
            <span className="text-christmas-orange">*</span>
          </label>
          <input
            id="recipientName"
            type="text"
            maxLength={60}
            value={recipientName}
            onChange={(e) => onChange("recipientName", e.target.value)}
            placeholder="e.g. John"
            autoComplete="off"
            aria-invalid={Boolean(errors.recipientName)}
            className="w-full rounded-2xl border border-lavender/25 bg-abyss/55 px-4 py-3 text-base text-snow placeholder:text-lavender/40 transition-colors focus:border-champagne-gold/70 focus:outline-none"
          />
          {errors.recipientName && (
            <p role="alert" className="text-xs text-christmas-orange">
              {errors.recipientName}
            </p>
          )}
          <p className="text-xs text-lavender/55">
            Shown on the sealed crimson envelope and greeting letter.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="senderName"
            className="flex items-center gap-2 text-sm font-medium text-lavender-soft"
          >
            <Gift className="h-4 w-4 text-christmas-orange" aria-hidden="true" />
            <span>Secret Santa&apos;s Name</span>
            <span className="text-christmas-orange">*</span>
          </label>
          <input
            id="senderName"
            type="text"
            maxLength={60}
            value={senderName}
            onChange={(e) => onChange("senderName", e.target.value)}
            placeholder="e.g. Maya or Your Secret Santa"
            autoComplete="off"
            aria-invalid={Boolean(errors.senderName)}
            className="w-full rounded-2xl border border-lavender/25 bg-abyss/55 px-4 py-3 text-base text-snow placeholder:text-lavender/40 transition-colors focus:border-champagne-gold/70 focus:outline-none"
          />
          {errors.senderName && (
            <p role="alert" className="text-xs text-christmas-orange">
              {errors.senderName}
            </p>
          )}
          <p className="text-xs text-lavender/55">
            Kept secret until the very end of the photo reveal.
          </p>
        </div>
      </div>

      {/* Live envelope tag preview */}
      <div className="mt-6 rounded-2xl border border-champagne-gold/25 bg-abyss/40 p-5">
        <p className="text-[11px] uppercase tracking-[0.22em] text-champagne-gold/80">
          Envelope Preview
        </p>
        <div className="mt-3 flex flex-col justify-between gap-4 rounded-xl bg-gradient-to-br from-[#982536] via-[#7b1927] to-[#59101b] p-5 shadow-inner sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-champagne-gold/75">
              Secret Delivery For
            </p>
            <p className="mt-1 font-handwriting text-3xl text-cream">
              {recipientName.trim() || "Someone Special"}
            </p>
          </div>
          <p className="text-xs text-cream/75">
            From:{" "}
            <span className="font-serif italic text-champagne-gold">
              Hidden until reveal
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
