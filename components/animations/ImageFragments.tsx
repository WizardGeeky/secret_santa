"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { clampAspectRatio, generateFragments } from "@/lib/reveal-utils";
import type { FragmentGridSize } from "@/types/surprise";

interface ImageFragmentsProps {
  imageUrl: string;
  alt: string;
  gridSize?: FragmentGridSize;
  seed?: string | number;
  replayToken?: number;
  onComplete?: () => void;
  className?: string;
}

/**
 * Signature Secret Santa photo reconstruction stage.
 * Splits the actual photograph into a 10x10, 12x12, or 15x15 CSS Grid
 * where every tile animates from a scattered position back to its exact
 * coordinates with staggered timing, golden sparkles, and a final zoom.
 */
export function ImageFragments({
  imageUrl,
  alt,
  gridSize = 12,
  seed = "christmas-2026",
  replayToken = 0,
  onComplete,
  className = "",
}: ImageFragmentsProps) {
  const prefersReduced = useReducedMotion();
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<number>(4 / 5);
  const [phase, setPhase] = useState<"loading" | "assembling" | "complete">(
    "loading"
  );
  const [maxSpreadPx, setMaxSpreadPx] = useState(380);
  const sparkleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    const updateSpread = () => {
      const w = window.innerWidth;
      setMaxSpreadPx(w < 480 ? 185 : w < 768 ? 270 : 400);
    };
    updateSpread();
    window.addEventListener("resize", updateSpread);
    return () => window.removeEventListener("resize", updateSpread);
  }, []);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Preload actual photograph to preserve its exact aspect ratio without distortion
  useEffect(() => {
    let cancelled = false;
    const img = new window.Image();
    img.decoding = "async";

    img.onload = () => {
      if (cancelled) return;
      setAspectRatio(clampAspectRatio(img.naturalWidth, img.naturalHeight));
      setFailedUrl(null);
      setLoadedUrl(imageUrl);
      setPhase(prefersReduced ? "complete" : "assembling");
    };

    img.onerror = () => {
      if (cancelled) return;
      setFailedUrl(imageUrl);
      setLoadedUrl(null);
      setPhase("complete");
    };

    img.src = imageUrl;
    return () => {
      cancelled = true;
    };
  }, [imageUrl, prefersReduced, replayToken]);

  const isLoaded = loadedUrl === imageUrl;
  const hasError = failedUrl === imageUrl;

  const fragments = useMemo(
    () => generateFragments(gridSize, `${seed}-${replayToken}`, maxSpreadPx),
    [gridSize, seed, replayToken, maxSpreadPx]
  );

  // Trigger completion slightly after slowest fragment settles
  const maxSettleMs = useMemo(() => {
    if (prefersReduced) return 900;
    let maxEnd = 0;
    for (const f of fragments) {
      maxEnd = Math.max(maxEnd, f.delay + f.duration);
    }
    return Math.ceil((maxEnd + 0.35) * 1000);
  }, [fragments, prefersReduced]);

  useEffect(() => {
    if (!isLoaded) return;
    if (prefersReduced) {
      const doneTimer = window.setTimeout(() => {
        onCompleteRef.current?.();
      }, 950);
      return () => window.clearTimeout(doneTimer);
    }

    const timer = window.setTimeout(() => {
      setPhase("complete");
      onCompleteRef.current?.();
    }, maxSettleMs);

    return () => window.clearTimeout(timer);
  }, [isLoaded, maxSettleMs, prefersReduced, replayToken]);

  // Golden sparkles synchronized with fragment convergence
  useEffect(() => {
    if (!isLoaded || prefersReduced) return;
    const canvas = sparkleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = parent.clientWidth || 360;
    const height = parent.clientHeight || 420;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sparkles = Array.from({ length: 42 }, (_, idx) => {
      const edge = idx % 4;
      const sx =
        edge === 0
          ? Math.random() * width
          : edge === 1
          ? width * 0.96
          : edge === 2
          ? Math.random() * width
          : width * 0.04;
      const sy =
        edge === 0
          ? height * 0.04
          : edge === 1
          ? Math.random() * height
          : edge === 2
          ? height * 0.96
          : Math.random() * height;
      return {
        x: sx + (Math.random() - 0.5) * 40,
        y: sy + (Math.random() - 0.5) * 40,
        vx: (width / 2 - sx) * 0.008 + (Math.random() - 0.5) * 1.4,
        vy: (height / 2 - sy) * 0.008 + (Math.random() - 0.5) * 1.4,
        size: 1.5 + Math.random() * 2.8,
        delay: Math.random() * 1400,
        life: 900 + Math.random() * 1100,
        gold: Math.random() > 0.25,
      };
    });

    const start = performance.now();
    let rafId = 0;

    const draw = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      let alive = false;
      for (const s of sparkles) {
        const local = elapsed - s.delay;
        if (local < 0) {
          alive = true;
          continue;
        }
        if (local > s.life) continue;
        alive = true;

        const progress = local / s.life;
        const alpha = Math.sin(progress * Math.PI);
        const px = s.x + s.vx * local * 0.05;
        const py = s.y + s.vy * local * 0.05;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, s.size * 3.8);
        grad.addColorStop(
          0,
          s.gold
            ? `rgba(255, 244, 210, ${alpha})`
            : `rgba(244, 155, 92, ${alpha})`
        );
        grad.addColorStop(
          0.45,
          s.gold
            ? `rgba(234, 203, 131, ${alpha * 0.5})`
            : `rgba(244, 123, 50, ${alpha * 0.35})`
        );
        grad.addColorStop(1, "rgba(234, 203, 131, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, s.size * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (alive && elapsed < maxSettleMs + 900) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [isLoaded, maxSettleMs, prefersReduced, replayToken]);

  return (
    <div
      className={`relative mx-auto flex w-full items-center justify-center ${className}`}
    >
      {/* Golden aura behind photo */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.15, scale: 0.92 }}
        animate={
          phase === "complete"
            ? { opacity: 0.72, scale: 1.06 }
            : { opacity: 0.38, scale: 1 }
        }
        transition={{ duration: 1.1, ease: "easeOut" }}
        className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-[radial-gradient(circle,rgba(234,203,131,0.38)_0%,rgba(244,123,50,0.16)_42%,transparent_72%)] blur-2xl"
      />

      {/* Responsive aspect-ratio frame preserving the exact photograph */}
      <div
        className="relative w-full max-w-[min(86vw,460px)] overflow-visible"
        style={{
          aspectRatio: `${aspectRatio}`,
          maxHeight: "58svh",
        }}
      >
        <div
          className="relative h-full w-full overflow-visible rounded-2xl"
          style={{
            boxShadow:
              phase === "complete"
                ? "0 0 0 1px rgba(234,203,131,0.6), 0 28px 70px -18px rgba(6,2,16,0.9), 0 0 60px -12px rgba(234,203,131,0.42)"
                : "none",
            transition: "box-shadow 0.8s ease",
          }}
        >
          {!isLoaded && !hasError && (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-champagne-gold/25 bg-midnight/60 backdrop-blur-md">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-champagne-gold/25 border-t-champagne-gold" />
              <p className="mt-4 text-sm text-lavender/80">
                Preparing your photograph...
              </p>
            </div>
          )}

          {hasError && (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-christmas-orange/40 bg-midnight/75 p-6 text-center">
              <p className="font-serif text-lg text-snow">
                Unable to load photograph
              </p>
              <p className="mt-2 text-sm text-lavender/75">
                Please check your connection and try replaying the reveal.
              </p>
            </div>
          )}

          {/* Fragment grid reconstruction layer */}
          {isLoaded && !prefersReduced && phase !== "complete" && (
            <div
              key={`grid-${gridSize}-${replayToken}`}
              aria-hidden="true"
              className="grid h-full w-full overflow-visible"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {fragments.map((frag) => (
                <motion.div
                  key={frag.id}
                  initial={{
                    x: frag.offsetX,
                    y: frag.offsetY,
                    rotate: frag.rotate,
                    scale: frag.scale,
                    opacity: 0,
                  }}
                  animate={{
                    x: 0,
                    y: 0,
                    rotate: 0,
                    scale: 1.025,
                    opacity: 1,
                  }}
                  transition={{
                    duration: frag.duration,
                    delay: frag.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    backgroundImage: `url("${imageUrl}")`,
                    backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                    backgroundPosition: `${frag.bgPosX}% ${frag.bgPosY}%`,
                    backgroundRepeat: "no-repeat",
                    willChange: "transform, opacity",
                  }}
                  className="relative"
                />
              ))}
            </div>
          )}

          {/* Seamless high-resolution final photograph (prevents hairline seams & handles reduced motion) */}
          {isLoaded && (
            <motion.div
              key={`final-${replayToken}`}
              initial={
                prefersReduced
                  ? { opacity: 0, scale: 0.96 }
                  : { opacity: 0, scale: 1 }
              }
              animate={
                prefersReduced
                  ? { opacity: 1, scale: 1 }
                  : phase === "complete"
                  ? { opacity: 1, scale: [1, 1.045, 1] }
                  : { opacity: 0, scale: 1 }
              }
              transition={
                prefersReduced
                  ? { duration: 0.9, ease: "easeOut" }
                  : { duration: 1.05, ease: [0.22, 1, 0.36, 1] }
              }
              className="absolute inset-0 overflow-hidden rounded-2xl border border-champagne-gold/45 bg-deep"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={alt}
                className="h-full w-full object-cover"
              />
              {/* Subtle warm vignette along outer rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/15"
              />
            </motion.div>
          )}
        </div>

        {/* Golden sparkle convergence overlay */}
        <canvas
          ref={sparkleCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 z-20"
        />
      </div>
    </div>
  );
}
