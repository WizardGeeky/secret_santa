"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Snowfall } from "@/components/animations/Snowfall";
import { GoldenParticles } from "@/components/animations/GoldenParticles";
import { WelcomeScreen } from "@/components/recipient/WelcomeScreen";
import { SecretEnvelope } from "@/components/recipient/SecretEnvelope";
import { SecretNote } from "@/components/recipient/SecretNote";
import { PhotoReveal } from "@/components/recipient/PhotoReveal";
import { FinalCelebration } from "@/components/recipient/FinalCelebration";
import type { ResolvedSurprise } from "@/types/surprise";

type Stage = "welcome" | "envelope" | "note" | "reveal" | "celebration";

interface RecipientExperienceProps {
  surprise: ResolvedSurprise;
  isPreview?: boolean;
  onExitPreview?: () => void;
  shareUrl?: string;
}

/**
 * Isolated recipient experience — completely separated from creator UI chrome.
 * Walks the recipient through: Welcome -> Wax Envelope -> Handwritten Letter ->
 * Fragment Photo Reconstruction -> Final Celebration.
 */
export function RecipientExperience({
  surprise,
  isPreview = false,
  onExitPreview,
  shareUrl,
}: RecipientExperienceProps) {
  const [stage, setStage] = useState<Stage>("welcome");
  const [cycle, setCycle] = useState(0);

  const handleReplay = () => {
    setCycle((c) => c + 1);
    setStage("envelope");
  };

  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-x-clip bg-[radial-gradient(circle_at_50%_15%,#34165f_0%,#241044_36%,#16092b_72%,#0d041b_100%)]">
      <Snowfall density={stage === "celebration" ? 48 : 30} />
      <GoldenParticles
        count={stage === "reveal" || stage === "celebration" ? 28 : 16}
        className="z-[5]"
      />

      {/* Preview banner only shown inside /preview or creator modal */}
      {isPreview && (
        <div className="relative z-40 flex flex-wrap items-center justify-between gap-2 border-b border-champagne-gold/30 bg-abyss/80 px-3 py-2.5 text-xs backdrop-blur-md sm:px-6">
          <span className="inline-flex min-w-0 items-center gap-2 text-champagne-gold">
            <span className="h-2 w-2 shrink-0 rounded-full bg-christmas-orange" />
            <span className="truncate">Preview Mode (draft only)</span>
          </span>
          {onExitPreview ? (
            <button
              type="button"
              onClick={onExitPreview}
              className="inline-flex items-center gap-1.5 rounded-full border border-lavender/30 px-3 py-1 text-lavender-soft hover:bg-white/10 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Editor
            </button>
          ) : (
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-full border border-lavender/30 px-3 py-1 text-lavender-soft hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Editor
            </Link>
          )}
        </div>
      )}

      {/* Subtle top emblem (no creator nav clutter) */}
      <header className="relative z-30 flex items-center justify-center px-4 pt-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-lavender/15 bg-midnight/45 px-4 py-1.5 text-[11px] uppercase tracking-[0.24em] text-lavender/75 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-champagne-gold" />
          <span>Secret Santa · 2026</span>
        </div>
      </header>

      {/* Main animated narrative stage */}
      <main className="relative z-20 flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <AnimatePresence mode="wait">
          {stage === "welcome" && (
            <WelcomeScreen
              key={`welcome-${cycle}`}
              recipientName={surprise.recipientName}
              onOpenEnvelope={() => setStage("envelope")}
            />
          )}

          {stage === "envelope" && (
            <SecretEnvelope
              key={`envelope-${cycle}`}
              recipientName={surprise.recipientName}
              onOpened={() => setStage("note")}
            />
          )}

          {stage === "note" && (
            <SecretNote
              key={`note-${cycle}`}
              recipientName={surprise.recipientName}
              note={surprise.note}
              signature={surprise.signature}
              onRevealNext={() => setStage("reveal")}
            />
          )}

          {stage === "reveal" && (
            <PhotoReveal
              key={`reveal-${cycle}`}
              imageUrl={surprise.photos.revealUrl}
              recipientName={surprise.recipientName}
              preRevealMessage={surprise.preRevealMessage}
              gridSize={surprise.gridSize}
              seed={`${surprise.surpriseId}-${cycle}`}
              onRevealFinished={() => setStage("celebration")}
            />
          )}

          {stage === "celebration" && (
            <FinalCelebration
              key={`celebration-${cycle}`}
              recipientName={surprise.recipientName}
              senderName={surprise.senderName}
              revealTitle={surprise.revealTitle}
              revealMessage={surprise.revealMessage}
              signature={surprise.signature}
              imageUrl={surprise.photos.heroUrl}
              allowReplay={surprise.allowReplay}
              onReplay={handleReplay}
              shareUrl={shareUrl}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Subtle footer progress indicator */}
      <footer className="relative z-20 flex items-center justify-center gap-2 pb-6">
        {(["welcome", "envelope", "note", "reveal", "celebration"] as Stage[]).map(
          (stepName) => {
            const order: Stage[] = [
              "welcome",
              "envelope",
              "note",
              "reveal",
              "celebration",
            ];
            const currentIndex = order.indexOf(stage);
            const idx = order.indexOf(stepName);
            return (
              <span
                key={stepName}
                aria-hidden="true"
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  idx === currentIndex
                    ? "w-8 bg-champagne-gold"
                    : idx < currentIndex
                    ? "w-3 bg-christmas-orange/80"
                    : "w-2 bg-lavender/25"
                }`}
              />
            );
          }
        )}
      </footer>
    </div>
  );
}
