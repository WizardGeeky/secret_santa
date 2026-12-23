"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * Scroll-linked editorial silhouette of Santa's sleigh and leaping reindeer
 * gliding smoothly along a gentle arc across the midnight sky.
 */
export function SantaSleighScroll() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  // Soft, weighty spring so Santa glides slowly and dreamily even during fast scrolling
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 20,
    damping: 26,
    mass: 1.9,
    restDelta: 0.0005,
  });

  // Gentle left -> right drift across the home page sky (matching vw/vh units)
  const x = useTransform(smoothProgress, [0, 1], ["-18vw", "96vw"]);
  const y = useTransform(
    smoothProgress,
    [0, 0.25, 0.5, 0.75, 1],
    ["16vh", "12vh", "14.5vh", "11vh", "14vh"]
  );
  const rotate = useTransform(
    smoothProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [-2.5, -1, 1.5, -1.2, 2]
  );
  const opacity = useTransform(
    smoothProgress,
    [0, 0.03, 0.1, 0.9, 0.98, 1],
    [0, 0.55, 0.88, 0.88, 0.4, 0]
  );

  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden"
    >
      <motion.div
        style={{ x, y, rotate, opacity }}
        className="absolute left-0 top-0 w-[190px] origin-center will-change-transform sm:w-[250px]"
      >
        <div className="relative">
          {/* Soft champagne-gold ambient glow around sleigh & reindeer */}
          <div className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(234,203,131,0.22)_0%,transparent_70%)] blur-xl" />

          {/* Stardust trail fading softly behind sleigh */}
          <div className="pointer-events-none absolute -left-24 top-1/2 h-[3px] w-28 -translate-y-1/2 rounded-full bg-gradient-to-l from-champagne-gold/65 via-christmas-orange/25 to-transparent blur-[1px]" />

          <svg
            viewBox="0 0 280 86"
            fill="none"
            className="relative h-auto w-full drop-shadow-[0_0_12px_rgba(234,203,131,0.45)]"
          >
            {/* Twinkling trail stars */}
            <circle cx="8" cy="52" r="1.7" fill="#EACB83" opacity="0.7" />
            <circle cx="22" cy="40" r="1.2" fill="#FFF9F2" opacity="0.8" />
            <circle cx="30" cy="61" r="1.4" fill="#F47B32" opacity="0.6" />
            <circle cx="44" cy="46" r="2" fill="#EACB83" opacity="0.9" />

            {/* Sleigh curved runner & ornate body */}
            <path
              d="M46 66 C56 66, 98 66, 114 66 C122 66, 126 60, 123 55"
              stroke="#EACB83"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M54 66 L58 58 M98 66 L96 58"
              stroke="#EACB83"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M50 58 L104 58 C111 58, 116 51, 117 44 C112 47, 106 47, 100 47 L78 47 C72 47, 67 42, 62 36 C56 36, 51 42, 50 50 Z"
              fill="#EACB83"
            />

            {/* Gift sack resting behind Santa */}
            <path
              d="M56 44 C53 34, 59 27, 67 29 C73 30, 77 37, 74 46 Z"
              fill="#D4AE60"
            />

            {/* Santa silhouette & pointed hat */}
            <path
              d="M78 47 C78 39, 82 32, 89 32 C95 32, 99 38, 98 47 Z"
              fill="#FFF9F2"
            />
            <circle cx="91" cy="27" r="5" fill="#FFF9F2" />
            <path
              d="M86 24 C86 18, 82 14, 77 17 C81 17, 83 20, 84 24 Z"
              fill="#F47B32"
            />
            <circle cx="76" cy="17.5" r="2" fill="#FFF9F2" />

            {/* Warm bow lantern */}
            <circle cx="116" cy="46" r="4" fill="#F47B32" opacity="0.9" />
            <circle cx="116" cy="46" r="8" fill="#F47B32" opacity="0.28" />

            {/* Golden reins linking sleigh to reindeer */}
            <path
              d="M100 43 C130 47, 152 43, 184 37"
              stroke="#EACB83"
              strokeWidth="1.2"
              strokeOpacity="0.8"
            />
            <path
              d="M100 43 C142 50, 186 42, 232 31"
              stroke="#EACB83"
              strokeWidth="1.1"
              strokeOpacity="0.65"
            />

            {/* Back reindeer (leaping gracefully) */}
            <g transform="translate(152, 22)">
              <path
                d="M10 24 C14 18, 28 16, 36 18 C40 12, 43 7, 47 7 C49 7, 50 9, 48 11 L43 13 C42 18, 41 24, 37 28 L33 28 L34 38 L31 38 L30 28 L18 28 L13 38 L10 38 L14 28 C10 28, 7 27, 4 30 L2 28 C5 25, 8 24, 10 24 Z"
                fill="#EACB83"
              />
              {/* Back reindeer antlers */}
              <path
                d="M44 7 L43 1 M43 4 L40 2 M46 7 L49 1 M48 4 L51 3"
                stroke="#EACB83"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M36 22 L44 29 M14 26 L5 34"
                stroke="#EACB83"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </g>

            {/* Lead reindeer (Rudolph) with glowing orange nose */}
            <g transform="translate(208, 12)">
              <path
                d="M10 24 C14 18, 28 16, 36 18 C40 12, 43 7, 47 7 C49 7, 50 9, 48 11 L43 13 C42 18, 41 24, 37 28 L33 28 L34 38 L31 38 L30 28 L18 28 L13 38 L10 38 L14 28 C10 28, 7 27, 4 30 L2 28 C5 25, 8 24, 10 24 Z"
                fill="#EACB83"
              />
              <path
                d="M44 7 L43 0.5 M43 3.5 L39.5 1.5 M46 7 L49.5 0.5 M48 4 L52 2.5"
                stroke="#EACB83"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M36 22 L45 28 M14 26 L4 34"
                stroke="#EACB83"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              {/* Glowing Rudolph nose */}
              <circle cx="50" cy="9.5" r="2.8" fill="#F47B32" />
              <circle cx="50" cy="9.5" r="7" fill="#F47B32" opacity="0.35" />
            </g>
          </svg>
        </div>
      </motion.div>
    </div>
  );
}
