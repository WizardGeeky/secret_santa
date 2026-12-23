"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface SnowfallProps {
  density?: number;
  className?: string;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftAmp: number;
  driftSpeed: number;
  phase: number;
  opacity: number;
}

export function Snowfall({ density = 52, className = "" }: SnowfallProps) {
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
    let flakes: Flake[] = [];
    let seed = 4219;

    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const responsiveCount = width < 640 ? Math.floor(density * 0.58) : density;
      flakes = Array.from({ length: responsiveCount }, () => ({
        x: rand() * width,
        y: rand() * height,
        r: 0.9 + rand() * 2.4,
        speedY: 0.35 + rand() * 0.9,
        driftAmp: 0.25 + rand() * 0.65,
        driftSpeed: 0.004 + rand() * 0.01,
        phase: rand() * Math.PI * 2,
        opacity: 0.2 + rand() * 0.55,
      }));
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 249, 242, ${f.opacity * 0.5})`;
        ctx.fill();
      }
    };

    resize();
    window.addEventListener("resize", resize);

    if (prefersReduced) {
      drawStatic();
      return () => window.removeEventListener("resize", resize);
    }

    let frame = 0;
    const render = () => {
      frame += 1;
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (const f of flakes) {
          f.y += f.speedY;
          f.x += Math.sin(frame * f.driftSpeed + f.phase) * f.driftAmp;

          if (f.y > height + 8) {
            f.y = -8;
            f.x = rand() * width;
          }
          if (f.x > width + 8) f.x = -8;
          if (f.x < -8) f.x = width + 8;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 249, 242, ${f.opacity})`;
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [density, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-10 ${className}`}
    />
  );
}
