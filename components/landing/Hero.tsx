"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, Gift, Sparkles } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { GoldenParticles } from "@/components/animations/GoldenParticles";

export function Hero() {
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden">
      {/* Editorial midnight purple Christmas hero photograph */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        <Image
          src="/images/hero-scene.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] sm:object-right"
        />
        {/* Seamless deep purple vignette so serif typography reads razor-sharp */}
        <div className="absolute inset-0 bg-gradient-to-r from-abyss via-deep/88 to-deep/25 lg:via-deep/78 lg:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep via-transparent to-abyss/55" />
      </div>

      {/* Subtle warm golden bokeh glow orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-christmas-orange/14 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 top-1/3 h-72 w-72 rounded-full bg-champagne-gold/12 blur-[100px]"
      />

      {/* Rising golden particles (subtle & calm) */}
      <GoldenParticles count={18} className="z-[2]" />

      {/* Main Hero Copy */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-champagne-gold/35 bg-midnight/65 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-champagne-gold backdrop-blur-md sm:px-4 sm:text-xs sm:tracking-[0.14em]"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>A Private Christmas Experience</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-serif text-[2rem] font-semibold leading-[1.1] tracking-tight text-snow sm:mt-6 sm:text-5xl lg:text-6xl"
          >
            Every Christmas Has a Secret.{" "}
            <span className="text-gold-shimmer">Let&apos;s Reveal Yours.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-xl text-sm leading-relaxed text-lavender-soft/85 sm:mt-6 sm:text-lg"
          >
            Create a magical surprise for someone special. Write a secret note,
            share a link and let the magic unfold.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:items-center sm:gap-3.5"
          >
            <LinkButton
              href="/create"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Gift className="h-5 w-5" aria-hidden="true" />
              <span>Create Your Surprise</span>
            </LinkButton>
            <LinkButton
              href="#how-it-works"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              <span>How It Works</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </motion.div>

          <p className="mt-6 text-xs tracking-wide text-white/70">
            Designed &amp; Developed by{" "}
            <a
              href="https://eswarb.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/80 underline underline-offset-4 transition-colors hover:text-white"
            >
              Eswar
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
