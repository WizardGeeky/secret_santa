"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface GoldenParticlesProps {
  count?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  sway: number;
  phase: number;
  baseAlpha: number;
  warmTint: boolean;
}

export function GoldenParticles({
  count = 28,
  className = "",
}: GoldenParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let particles: Particle[] = [];
    let seed = 8831;

    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const responsiveCount = width < 640 ? Math.floor(count * 0.65) : count;
      particles = Array.from({ length: responsiveCount }, () => ({
        x: rand() * width,
        y: rand() * height,
        radius: 1.1 + rand() * 2.6,
        speedY: 0.14 + rand() * 0.34,
        sway: 0.15 + rand() * 0.35,
        phase: rand() * Math.PI * 2,
        baseAlpha: 0.18 + rand() * 0.5,
        warmTint: rand() > 0.3,
      }));
    };

    const drawFrame = (t: number, move: boolean) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (move) {
          p.y -= p.speedY;
          p.x += Math.sin(t * 0.012 + p.phase) * p.sway;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = rand() * width;
          }
        }
        const pulse = move ? 0.55 + 0.45 * Math.sin(t * 0.03 + p.phase) : 0.7;
        const alpha = p.baseAlpha * pulse;

        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
        if (p.warmTint) {
          glow.addColorStop(0, `rgba(234, 203, 131, ${alpha})`);
          glow.addColorStop(0.45, `rgba(244, 123, 50, ${alpha * 0.32})`);
          glow.addColorStop(1, "rgba(234, 203, 131, 0)");
        } else {
          glow.addColorStop(0, `rgba(232, 223, 255, ${alpha * 0.9})`);
          glow.addColorStop(1, "rgba(199, 181, 244, 0)");
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    window.addEventListener("resize", resize);

    if (prefersReduced) {
      drawFrame(0, false);
      return () => window.removeEventListener("resize", resize);
    }

    let t = 0;
    const loop = () => {
      t += 1;
      if (!document.hidden) {
        drawFrame(t, true);
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [count, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    />
  );
}
