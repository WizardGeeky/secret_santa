"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Gift, Sparkles } from "lucide-react";
import { ImageFragments } from "@/components/animations/ImageFragments";
import { Button } from "@/components/ui/Button";
import type { FragmentGridSize } from "@/types/surprise";

interface PhotoRevealProps {
  imageUrl: string;
  recipientName: string;
  preRevealMessage?: string;
  gridSize: FragmentGridSize;
  seed: string;
  onRevealFinished: () => void;
}

/**
 * Two-stage cinematic photo reveal:
 * 1) Anticipation screen with glowing gift box ("A Little Christmas Magic Is Coming...")
 * 2) Actual photograph reconstructed from scattered fragments with golden sparkles
 */
export function PhotoReveal({
  imageUrl,
  recipientName,
  preRevealMessage,
  gridSize,
  seed,
  onRevealFinished,
}: PhotoRevealProps) {
  const [stage, setStage] = useState<"teaser" | "reconstructing" | "done">(
    "teaser"
  );

  const handleReconstructionComplete = () => {
    setStage("done");
  };

  if (stage === "teaser") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex w-full max-w-xl flex-col items-center text-center"
      >
        <div className="relative flex h-28 w-28 items-center justify-center">
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.25, 1], opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-champagne-gold/25 blur-2xl"
          />
          <motion.div
            animate={{
              y: [0, -8, 0],
              rotate: [-4, 4, -4],
            }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-champagne-gold/45 bg-midnight/80 shadow-[0_20px_50px_-15px_rgba(244,123,50,0.45)] backdrop-blur-md"
          >
            <Gift className="h-11 w-11 text-christmas-orange" strokeWidth={1.6} />
          </motion.div>
        </div>

        <p className="mt-8 text-xs font-medium uppercase tracking-[0.26em] text-champagne-gold">
          Almost Time, {recipientName}
        </p>

        <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-snow sm:text-5xl">
          A Little Christmas Magic Is Coming...
        </h2>

        <p className="mt-4 max-w-md text-base leading-relaxed text-lavender-soft/80">
          {preRevealMessage?.trim()
            ? preRevealMessage
            : "Take a breath and watch closely as a hidden memory comes together piece by piece."}
        </p>

        <div className="mt-9">
          <Button
            variant="primary"
            size="lg"
            onClick={() => setStage("reconstructing")}
          >
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>Next — Reveal the Photo</span>
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex w-full max-w-2xl flex-col items-center text-center"
    >
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 text-xs font-medium uppercase tracking-[0.26em] text-champagne-gold"
      >
        {stage === "done"
          ? "The Secret Is Unfolded"
          : "Reconstructing Your Memory..."}
      </motion.p>

      <ImageFragments
        imageUrl={imageUrl}
        alt={`Secret Santa photograph revealed for ${recipientName}`}
        gridSize={gridSize}
        seed={seed}
        onComplete={handleReconstructionComplete}
      />

      <div className="mt-9 min-h-[56px]">
        {stage === "done" && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <Button variant="primary" size="lg" onClick={onRevealFinished}>
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>See Who Sent It</span>
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
