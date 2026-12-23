"use client";

import { motion } from "framer-motion";
import { Feather, ImagePlus, SendHorizontal } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Create your secret message",
    description:
      "Compose a heartfelt note on textured cream stationery. Preview your handwritten letter live as you write and seal it with your custom reveal wish.",
    icon: Feather,
    accent: "text-champagne-gold",
    ring: "border-champagne-gold/35 bg-champagne-gold/10",
  },
  {
    number: "02",
    title: "Upload a photograph",
    description:
      "Add a cherished holiday portrait or keepsake photo. Crop it neatly, choose how finely it splits into magic fragments, and upload it safely.",
    icon: ImagePlus,
    accent: "text-christmas-orange",
    ring: "border-christmas-orange/35 bg-christmas-orange/12",
  },
  {
    number: "03",
    title: "Share your magical surprise",
    description:
      "Create a private link with a QR code and WhatsApp share. When opened, the envelope unseals and your photo comes together piece by piece.",
    icon: SendHorizontal,
    accent: "text-lavender",
    ring: "border-lavender/35 bg-lavender/12",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative z-20 mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-champagne-gold">
          Three Simple Moments
        </p>
        <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-snow sm:text-4xl lg:text-5xl">
          How the Magic Unfolds
        </h2>
        <p className="mt-4 text-base leading-relaxed text-lavender/80">
          Every detail is sealed inside a single shareable link — no sign-ups,
          no stored inbox, just pure Christmas wonder.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.65,
                delay: index * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="glass-card group relative flex flex-col rounded-3xl p-7 transition-transform duration-300 hover:-translate-y-1 hover:border-champagne-gold/35"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border ${step.ring}`}
                >
                  <Icon className={`h-5 w-5 ${step.accent}`} strokeWidth={1.8} />
                </span>
                <span className="font-serif text-2xl font-medium text-champagne-gold/45">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-6 font-serif text-xl font-semibold text-snow">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-lavender/78">
                {step.description}
              </p>

              <div
                aria-hidden="true"
                className="mt-auto pt-6"
              >
                <div className="h-px w-full bg-gradient-to-r from-champagne-gold/35 via-lavender/20 to-transparent" />
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
