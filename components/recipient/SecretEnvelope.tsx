"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface SecretEnvelopeProps {
  recipientName: string;
  onOpened: () => void;
}

/**
 * Tactile crimson envelope with embossed gold wax seal and hinged flap opening animation.
 */
export function SecretEnvelope({
  recipientName,
  onOpened,
}: SecretEnvelopeProps) {
  const [opening, setOpening] = useState(false);

  const triggerOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpened();
    }, 1050);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, y: -30, scale: 0.96 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-lg flex-col items-center text-center"
    >
      <p className="mb-6 text-xs font-medium uppercase tracking-[0.24em] text-champagne-gold/90">
        {opening ? "Breaking the wax seal..." : "Tap the wax seal to unseal"}
      </p>

      <button
        type="button"
        onClick={triggerOpen}
        aria-label={`Open secret envelope addressed to ${recipientName}`}
        className="group relative w-full max-w-[340px] aspect-[16/10.8] cursor-pointer rounded-2xl text-left focus-visible:outline-offset-4 sm:max-w-[400px] sm:aspect-[16/10.6]"
        style={{ perspective: "1200px" }}
      >
        {/* Envelope back base */}
        <div className="envelope-body absolute inset-0 overflow-hidden rounded-2xl border border-champagne-gold/30">
          {/* Subtle inner gold trim */}
          <div className="pointer-events-none absolute inset-2 rounded-xl border border-champagne-gold/18" />

          {/* Corner Christmas postage stamp */}
          <div
            aria-hidden="true"
            className="absolute right-4 top-4 z-10 flex h-12 w-10 flex-col items-center justify-center rounded-sm border border-dashed border-champagne-gold/65 bg-cream/95 text-crimson shadow-sm rotate-3"
          >
            <Sparkles className="h-3.5 w-3.5 text-christmas-orange" />
            <span className="mt-0.5 text-[7px] font-bold uppercase tracking-wider text-ink">
              DEC 25
            </span>
          </div>

          {/* Rising letter sheet inside envelope */}
          <motion.div
            initial={{ y: "28%", opacity: 0.95 }}
            animate={opening ? { y: "-38%", opacity: 1 } : { y: "28%", opacity: 0.95 }}
            transition={{ duration: 0.72, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="cream-paper absolute inset-x-5 bottom-3 top-6 z-10 rounded-xl px-5 py-4"
          >
            <p className="font-handwriting text-xl text-ink/85">
              Hey {recipientName}!
            </p>
            <div className="mt-2 space-y-2 opacity-30">
              <div className="h-1.5 w-4/5 rounded bg-ink/50" />
              <div className="h-1.5 w-3/5 rounded bg-ink/40" />
              <div className="h-1.5 w-2/3 rounded bg-ink/40" />
            </div>
          </motion.div>

          {/* Left/right side triangular folds */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                "linear-gradient(to bottom right, transparent 49.5%, rgba(112, 22, 36, 0.95) 50%)",
              clipPath: "polygon(0 0, 52% 55%, 0 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                "linear-gradient(to bottom left, transparent 49.5%, rgba(96, 17, 29, 0.95) 50%)",
              clipPath: "polygon(100% 0, 48% 55%, 100% 100%)",
            }}
          />

          {/* Bottom pocket fold */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[62%]"
            style={{
              background:
                "linear-gradient(180deg, #8c2030 0%, #681421 100%)",
              clipPath: "polygon(0 100%, 50% 8%, 100% 100%)",
              borderTop: "1px solid rgba(234, 203, 131, 0.25)",
            }}
          />

          {/* Recipient calligraphy address */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 text-center">
            <span className="text-[10px] uppercase tracking-[0.22em] text-champagne-gold/80">
              Secret Delivery For
            </span>
            <p className="mt-0.5 font-handwriting text-2xl text-cream">
              {recipientName}
            </p>
          </div>
        </div>

        {/* Hinged top flap */}
        <motion.div
          aria-hidden="true"
          initial={{ rotateX: 0 }}
          animate={opening ? { rotateX: 175 } : { rotateX: 0 }}
          transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
          style={{
            transformOrigin: "top center",
            transformStyle: "preserve-3d",
            clipPath: "polygon(0 0, 100% 0, 50% 100%)",
            background:
              "linear-gradient(180deg, #ad3143 0%, #861d2c 70%, #6e1522 100%)",
          }}
          className="absolute inset-x-0 top-0 z-30 h-[57%] rounded-t-2xl shadow-lg"
        />

        {/* Embossed crimson wax seal */}
        <motion.div
          animate={
            opening
              ? { scale: 0.2, opacity: 0, rotate: -25 }
              : { scale: 1, opacity: 1, rotate: 0 }
          }
          transition={{ duration: 0.35, ease: "easeIn" }}
          className="wax-seal absolute left-1/2 top-[52%] z-40 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-gold/45 transition-transform duration-300 group-hover:scale-105"
        >
          <span className="font-serif text-lg font-bold tracking-wider text-champagne-gold drop-shadow">
            SS
          </span>
        </motion.div>
      </button>

      <p className="mt-7 text-sm text-lavender/70">
        Sealed with warmth from your Secret Santa
      </p>
    </motion.div>
  );
}
