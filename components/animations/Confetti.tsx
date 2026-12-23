"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface ConfettiProps {
  triggerKey?: number | string;
  active?: boolean;
  durationMs?: number;
}

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vr: number;
  tilt: number;
  vtilt: number;
  shape: "rect" | "circle";
}

const PALETTE = [
  "#EACB83",
  "#FFF4D2",
  "#F47B32",
  "#FF9C59",
  "#C7B5F4",
  "#E8DFFF",
  "#FFF9F2",
];

export function Confetti({
  triggerKey = 0,
  active = true,
  durationMs = 4600,
}: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!active || prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width < 640 ? 90 : 140;
    const pieces: Piece[] = Array.from({ length: count }, (_, idx) => {
      const fromLeft = idx % 2 === 0;
      const originX = fromLeft ? width * 0.16 : width * 0.84;
      const originY = height * 0.28;
      const angle = fromLeft
        ? -Math.PI / 2.6 + (Math.random() - 0.5) * 0.9
        : Math.PI + Math.PI / 2.6 + (Math.random() - 0.5) * 0.9;
      const speed = 6 + Math.random() * 11;

      return {
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 8,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        tilt: Math.random() * Math.PI,
        vtilt: 0.08 + Math.random() * 0.14,
        shape: Math.random() > 0.78 ? "circle" : "rect",
      };
    });

    const start = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      if (elapsed > durationMs) {
        return;
      }

      const fade =
        elapsed > durationMs * 0.68
          ? Math.max(0, 1 - (elapsed - durationMs * 0.68) / (durationMs * 0.32))
          : 1;

      for (const p of pieces) {
        p.vy += 0.22; // gravity
        p.vx *= 0.988; // air drag
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        p.tilt += p.vtilt;

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, durationMs, prefersReduced, triggerKey]);

  if (!active || prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
