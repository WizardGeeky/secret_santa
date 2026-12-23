"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Gift, RotateCcw, Share2, Sparkles } from "lucide-react";
import { Confetti } from "@/components/animations/Confetti";
import { Button, LinkButton } from "@/components/ui/Button";

interface FinalCelebrationProps {
  recipientName: string;
  senderName: string;
  revealTitle: string;
  revealMessage: string;
  signature?: string;
  imageUrl: string;
  allowReplay: boolean;
  onReplay: () => void;
  shareUrl?: string;
}

export function FinalCelebration({
  recipientName,
  senderName,
  revealTitle,
  revealMessage,
  signature,
  imageUrl,
  allowReplay,
  onReplay,
  shareUrl,
}: FinalCelebrationProps) {
  const [confettiKey, setConfettiKey] = useState(1);
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const handleShare = async () => {
    const urlToShare = shareUrl ?? (typeof window !== "undefined" ? window.location.origin : "");
    const shareText = "Create your own magical Secret Santa surprise! 🎅🎄";

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Secret Santa — A Magical Christmas Surprise",
          text: shareText,
          url: urlToShare,
        });
        return;
      } catch {
        // User cancelled or share failed; fall through to clipboard
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(urlToShare);
        setSharedFeedback(true);
        window.setTimeout(() => setSharedFeedback(false), 2500);
      } catch {
        // ignore clipboard denial
      }
    }
  };

  return (
    <>
      <Confetti triggerKey={confettiKey} active durationMs={4800} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-3xl text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/45 bg-champagne-gold/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-gold"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>It&apos;s Your Secret Santa!</span>
        </motion.div>

        <h1 className="mt-4 break-words font-serif text-3xl font-semibold leading-tight text-snow sm:text-5xl">
          {revealTitle}
        </h1>

        {/* Celebratory card featuring actual uploaded photo */}
        <div className="glass-card-gold mt-7 overflow-hidden rounded-[1.5rem] p-4 sm:mt-8 sm:rounded-[2rem] sm:p-8">
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-champagne-gold/50 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.85)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt={`From ${senderName}, your Secret Santa`}
                  className="max-h-[420px] w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-abyss/90 via-abyss/40 to-transparent px-4 pb-3 pt-10 text-left">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-champagne-gold/90">
                    Your Secret Santa Is
                  </p>
                  <p className="font-serif text-xl font-semibold text-snow">
                    {senderName}
                  </p>
                </div>
              </div>
            </div>

            <div className="text-left md:col-span-6">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-christmas-orange">
                Merry Christmas, {recipientName}
              </p>

              <p className="mt-3 font-serif text-2xl font-semibold text-snow sm:text-3xl">
                {senderName}
              </p>

              <div className="my-5 h-px w-20 bg-gradient-to-r from-champagne-gold to-transparent" />

              <p className="whitespace-pre-wrap text-sm leading-relaxed text-lavender-soft/90 sm:text-base">
                {revealMessage}
              </p>

              {signature?.trim() && (
                <p className="mt-5 font-handwriting text-3xl text-champagne-gold">
                  {signature}
                </p>
              )}

              <button
                type="button"
                onClick={() => setConfettiKey((k) => k + 1)}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-lavender/70 transition-colors hover:text-champagne-gold cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Burst more confetti</span>
              </button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {allowReplay && (
            <Button
              variant="primary"
              size="lg"
              onClick={onReplay}
              className="w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Replay the Magic</span>
            </Button>
          )}
          <Button
            variant="gold"
            size="lg"
            onClick={handleShare}
            className="w-full sm:w-auto"
          >
            {sharedFeedback ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Share This Experience</span>
              </>
            )}
          </Button>
          <LinkButton
            href="/create"
            variant="secondary"
            size="lg"
            className="w-full sm:w-auto"
          >
            <Gift className="h-4 w-4" aria-hidden="true" />
            <span>Create Your Own</span>
          </LinkButton>
        </div>
      </motion.div>
    </>
  );
}
