import type { FragmentGridSize } from "@/types/surprise";

export interface FragmentSpec {
  id: number;
  row: number;
  col: number;
  offsetX: number; // percent of container width (-110..110)
  offsetY: number; // percent of container height (-110..110)
  rotate: number; // degrees
  scale: number;
  delay: number; // seconds
  duration: number; // seconds
  bgPosX: number; // CSS background-position X %
  bgPosY: number; // CSS background-position Y %
  distanceFromCenter: number;
}

/**
 * Deterministic PRNG so animations replay reliably and never trigger hydration mismatches.
 */
export function createSeededRng(seedInput: string | number): () => number {
  let seed = 0;
  if (typeof seedInput === "number") {
    seed = seedInput >>> 0;
  } else {
    for (let i = 0; i < seedInput.length; i += 1) {
      seed = (Math.imul(31, seed) + seedInput.charCodeAt(i)) | 0;
    }
    seed = seed >>> 0;
  }
  if (seed === 0) seed = 0x9e3779b9;

  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates scattered fragment coordinates that spiral gracefully inward
 * toward the exact photograph position, peaking from edges toward the center.
 */
export function generateFragments(
  gridSize: FragmentGridSize,
  seed: string | number,
  maxSpreadPx = 420
): FragmentSpec[] {
  const rng = createSeededRng(seed);
  const center = (gridSize - 1) / 2;
  const maxDist = Math.hypot(center, center) || 1;
  const fragments: FragmentSpec[] = [];
  const scaleFactor = Math.max(0.42, Math.min(1, maxSpreadPx / 420));

  for (let row = 0; row < gridSize; row += 1) {
    for (let col = 0; col < gridSize; col += 1) {
      const dx = col - center;
      const dy = row - center;
      const distNorm = Math.hypot(dx, dy) / maxDist;

      // Bias scatter slightly outward along polar angle with generous randomness
      const baseAngle = Math.atan2(dy || rng() - 0.5, dx || rng() - 0.5);
      const jitterAngle = (rng() - 0.5) * Math.PI * 1.15;
      const angle = baseAngle + jitterAngle;
      const spread = (110 + rng() * 240 + distNorm * 130) * scaleFactor;

      const offsetX = Math.cos(angle) * spread;
      const offsetY = Math.sin(angle) * spread;
      const rotate = (rng() - 0.5) * 180;
      const scale = 0.32 + rng() * 0.45;

      // Outer fragments drift in slightly earlier, creating a magical convergence wave
      const delay = (1 - distNorm) * 0.65 + rng() * 0.85;
      const duration = 1.1 + rng() * 0.65;

      const bgPosX = gridSize > 1 ? (col / (gridSize - 1)) * 100 : 50;
      const bgPosY = gridSize > 1 ? (row / (gridSize - 1)) * 100 : 50;

      fragments.push({
        id: row * gridSize + col,
        row,
        col,
        offsetX,
        offsetY,
        rotate,
        scale,
        delay,
        duration,
        bgPosX,
        bgPosY,
        distanceFromCenter: distNorm,
      });
    }
  }

  return fragments;
}

export function clampAspectRatio(width: number, height: number): number {
  if (!width || !height || width <= 0 || height <= 0) return 4 / 5;
  const ratio = width / height;
  // Keep extreme panoramas or tall screenshots graceful in reveal stage
  return Math.min(Math.max(ratio, 0.58), 1.85);
}
