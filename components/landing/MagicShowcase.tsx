"use client";

import { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { ImageFragments } from "@/components/animations/ImageFragments";
import { Button, LinkButton } from "@/components/ui/Button";
import type { FragmentGridSize } from "@/types/surprise";

const GRID_OPTIONS: FragmentGridSize[] = [10, 12, 15];

export function MagicShowcase() {
  const [gridSize, setGridSize] = useState<FragmentGridSize>(12);
  const [replayToken, setReplayToken] = useState(0);
  const [started, setStarted] = useState(false);

  const handlePlay = (nextGrid?: FragmentGridSize) => {
    if (nextGrid) setGridSize(nextGrid);
    setStarted(true);
    setReplayToken((prev) => prev + 1);
  };

  return (
    <section className="relative z-20 mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
      <div className="glass-card-gold overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:p-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-champagne-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Signature Reveal</span>
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-snow sm:text-4xl">
              Watch a Memory Come Back Together
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-lavender-soft/80 sm:text-base">
              When your recipient opens their gift, the actual photograph you
              uploaded arrives as shimmering fragments drifting through
              midnight air — locking into place with golden light to reveal who
              was behind the magic.
            </p>

            {/* Grid density selector */}
            <div className="mt-7">
              <p className="text-xs uppercase tracking-[0.16em] text-lavender/65">
                Preview fragment density
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {GRID_OPTIONS.map((size) => {
                  const selected = size === gridSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handlePlay(size)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all cursor-pointer border ${
                        selected
                          ? "border-champagne-gold/70 bg-champagne-gold/20 text-champagne-gold"
                          : "border-lavender/25 bg-white/[0.04] text-lavender/80 hover:border-lavender/50"
                      }`}
                    >
                      {size}×{size} ({size * size} tiles)
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
              <Button
                variant="gold"
                size="md"
                onClick={() => handlePlay()}
                className="w-full sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{started ? "Replay Sample Reveal" : "Watch Reveal Demo"}</span>
              </Button>
              <LinkButton
                href="/create"
                variant="primary"
                size="md"
                className="w-full sm:w-auto"
              >
                Create With Your Photo
              </LinkButton>
            </div>
            <p className="mt-3 text-xs text-lavender/55">
              Sample preview uses our holiday showcase photo. Surprises you
              create always reconstruct your real uploaded photograph.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="relative mx-auto flex min-h-[290px] max-w-[440px] items-center justify-center overflow-hidden rounded-3xl border border-lavender/15 bg-abyss/55 p-4 sm:min-h-[340px] sm:p-8">
              {started ? (
                <ImageFragments
                  imageUrl="/images/sample-surprise.jpg"
                  alt="Sample Secret Santa Christmas gift photograph"
                  gridSize={gridSize}
                  seed="landing-demo"
                  replayToken={replayToken}
                />
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className="relative overflow-hidden rounded-2xl border border-champagne-gold/35 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/sample-surprise.jpg"
                      alt="Sample Secret Santa photograph preview"
                      className="h-64 w-64 object-cover opacity-55 blur-[2px] sm:h-72 sm:w-72"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-deep/45 p-4 backdrop-blur-[1px]">
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => handlePlay(gridSize)}
                      >
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>Play Fragment Reveal</span>
                      </Button>
                    </div>
                  </div>
                  <p className="mt-4 font-handwriting text-xl text-champagne-gold">
                    Tap to see {gridSize * gridSize} pieces assemble
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
