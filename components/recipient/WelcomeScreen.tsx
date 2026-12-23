"use client";

import { motion } from "framer-motion";
import { MailOpen, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface WelcomeScreenProps {
  recipientName: string;
  onOpenEnvelope: () => void;
}

export function WelcomeScreen({
  recipientName,
  onOpenEnvelope,
}: WelcomeScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -16 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-xl flex-col items-center text-center"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex h-24 w-24 items-center justify-center rounded-full border border-champagne-gold/45 bg-midnight/75 shadow-[0_0_55px_-10px_rgba(234,203,131,0.5)] backdrop-blur-md"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-christmas-orange/30 animate-ping"
          style={{ animationDuration: "3.2s" }}
        />
        <Sparkles className="h-9 w-9 text-champagne-gold" strokeWidth={1.6} />
      </motion.div>

      <p className="mt-8 text-xs font-medium uppercase tracking-[0.26em] text-champagne-gold">
        Christmas 2026 · A Secret Awaits
      </p>

      <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-snow sm:text-5xl">
        For <span className="text-gold-shimmer">{recipientName}</span>
      </h1>

      <p className="mt-4 max-w-md text-base leading-relaxed text-lavender-soft/80">
        Someone special has sealed a private Christmas letter and a hidden
        photograph just for you. Find a quiet moment and break the wax seal.
      </p>

      <div className="mt-9">
        <Button variant="primary" size="lg" onClick={onOpenEnvelope}>
          <MailOpen className="h-5 w-5" aria-hidden="true" />
          <span>Open Your Secret Letter</span>
        </Button>
      </div>
    </motion.div>
  );
}
