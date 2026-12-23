"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Music2, VolumeX } from "lucide-react";

/**
 * Pure Web Audio API Christmas music-box + sleigh-bell synthesizer.
 * Zero external audio files, zero broken URLs, zero copyright issues.
 * Plays a gentle, looping public-domain "Jingle Bells" arrangement on user toggle.
 */

// Frequency lookup (Hz)
const N = {
  REST: 0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
} as const;

type NoteStep = { f: number; b: number; bell?: boolean };

// Classic "Jingle Bells" chorus in C major (gentle music-box pacing)
const MELODY: NoteStep[] = [
  // Jin-gle bells, jin-gle bells
  { f: N.E5, b: 1, bell: true },
  { f: N.E5, b: 1 },
  { f: N.E5, b: 2, bell: true },
  { f: N.E5, b: 1, bell: true },
  { f: N.E5, b: 1 },
  { f: N.E5, b: 2, bell: true },
  // Jin-gle all the way
  { f: N.E5, b: 1, bell: true },
  { f: N.G5, b: 1 },
  { f: N.C5, b: 1.5, bell: true },
  { f: N.D5, b: 0.5 },
  { f: N.E5, b: 3, bell: true },
  { f: N.REST, b: 1 },
  // Oh what fun it is to ride
  { f: N.F5, b: 1, bell: true },
  { f: N.F5, b: 1 },
  { f: N.F5, b: 1.5, bell: true },
  { f: N.F5, b: 0.5 },
  { f: N.F5, b: 1, bell: true },
  { f: N.E5, b: 1 },
  { f: N.E5, b: 1, bell: true },
  { f: N.E5, b: 0.5 },
  { f: N.E5, b: 0.5 },
  // In a one-horse o-pen sleigh
  { f: N.E5, b: 1, bell: true },
  { f: N.D5, b: 1 },
  { f: N.D5, b: 1, bell: true },
  { f: N.E5, b: 1 },
  { f: N.D5, b: 2, bell: true },
  { f: N.G5, b: 2 },
  // Jin-gle bells, jin-gle bells
  { f: N.E5, b: 1, bell: true },
  { f: N.E5, b: 1 },
  { f: N.E5, b: 2, bell: true },
  { f: N.E5, b: 1, bell: true },
  { f: N.E5, b: 1 },
  { f: N.E5, b: 2, bell: true },
  // Jin-gle all the way
  { f: N.E5, b: 1, bell: true },
  { f: N.G5, b: 1 },
  { f: N.C5, b: 1.5, bell: true },
  { f: N.D5, b: 0.5 },
  { f: N.E5, b: 3, bell: true },
  { f: N.REST, b: 1 },
  // Oh what fun it is to ride
  { f: N.F5, b: 1, bell: true },
  { f: N.F5, b: 1 },
  { f: N.F5, b: 1.5, bell: true },
  { f: N.F5, b: 0.5 },
  { f: N.F5, b: 1, bell: true },
  { f: N.E5, b: 1 },
  { f: N.E5, b: 1, bell: true },
  { f: N.E5, b: 0.5 },
  { f: N.E5, b: 0.5 },
  // In a one-horse o-pen sleigh!
  { f: N.G5, b: 1, bell: true },
  { f: N.G5, b: 1 },
  { f: N.F5, b: 1, bell: true },
  { f: N.D5, b: 1 },
  { f: N.C5, b: 3.2, bell: true },
  { f: N.REST, b: 1.8 },
];

// Gentle companion harmony roots cycled on strong measures
const BASS_CYCLE = [N.C4, N.C4, N.F4, N.G4, N.C4, N.C4, N.F4, N.G4];

export function SantaMusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);
  const barRef = useRef(0);
  const playingRef = useRef(false);
  const userStoppedRef = useRef(false);

  const createNoiseBuffer = (ctx: AudioContext): AudioBuffer => {
    const length = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.032));
    }
    return buffer;
  };

  const noiseBufferRef = useRef<AudioBuffer | null>(null);

  const playMusicBoxNote = useCallback(
    (freq: number, startTime: number, durSec: number, bass = false) => {
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master || freq <= 0) return;

      // Fundamental warm tone
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = bass ? "sine" : "triangle";
      osc.frequency.setValueAtTime(bass ? freq / 2 : freq, startTime);

      const peak = bass ? 0.28 : 0.42;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peak, startTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + Math.max(0.28, durSec * (bass ? 1.8 : 1.5))
      );

      osc.connect(gain);
      gain.connect(master);
      osc.start(startTime);
      osc.stop(startTime + Math.max(0.32, durSec * 1.9));

      // Delicate crystalline celesta overtone for melody notes
      if (!bass) {
        const chime = ctx.createOscillator();
        const chimeGain = ctx.createGain();
        chime.type = "sine";
        chime.frequency.setValueAtTime(freq * 2, startTime);

        chimeGain.gain.setValueAtTime(0.0001, startTime);
        chimeGain.gain.linearRampToValueAtTime(0.16, startTime + 0.012);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec * 0.9);

        chime.connect(chimeGain);
        chimeGain.connect(master);
        chime.start(startTime);
        chime.stop(startTime + durSec * 1.05);
      }
    },
    []
  );

  const playSleighBell = useCallback((startTime: number) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;

    if (!noiseBufferRef.current) {
      noiseBufferRef.current = createNoiseBuffer(ctx);
    }

    const src = ctx.createBufferSource();
    src.buffer = noiseBufferRef.current;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(6800, startTime);
    filter.Q.setValueAtTime(3.2, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.14, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(startTime);
  }, []);

  const stopMusic = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    }
  }, []);

  const scheduleNextRef = useRef<() => void>(() => {});

  useEffect(() => {
    scheduleNextRef.current = () => {
      if (!playingRef.current || !ctxRef.current) return;
      const ctx = ctxRef.current;
      const beatSec = 0.31; // cozy gentle tempo (~96 BPM eighth-pulse feel)
      const step = MELODY[stepRef.current];
      const now = ctx.currentTime + 0.03;

      if (step.f > 0) {
        playMusicBoxNote(step.f, now, step.b * beatSec, false);
      }

      if (step.bell) {
        playSleighBell(now);
      }

      // Soft warm bass chord every 4 notes
      if (stepRef.current % 4 === 0) {
        const bassNote = BASS_CYCLE[barRef.current % BASS_CYCLE.length];
        playMusicBoxNote(bassNote, now, beatSec * 3.8, true);
        barRef.current += 1;
      }

      stepRef.current = (stepRef.current + 1) % MELODY.length;

      timerRef.current = window.setTimeout(
        () => scheduleNextRef.current(),
        Math.max(120, Math.round(step.b * beatSec * 1000))
      );
    };
  }, [playMusicBoxNote, playSleighBell]);

  const ensureAudioGraph = useCallback((): AudioContext | null => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current || ctxRef.current.state === "closed") {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-10, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, ctx.currentTime);
      compressor.release.setValueAtTime(0.15, ctx.currentTime);

      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(compressor);
      compressor.connect(ctx.destination);
      ctxRef.current = ctx;
      masterGainRef.current = master;
      noiseBufferRef.current = null;
    }

    return ctxRef.current;
  }, []);

  const beginPlaybackIfRunning = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return false;
    if (ctx.state !== "running" || userStoppedRef.current || playingRef.current) {
      return false;
    }

    master.gain.setTargetAtTime(0.75, ctx.currentTime, 0.12);
    playingRef.current = true;
    setPlaying(true);
    scheduleNextRef.current();
    return true;
  }, []);

  const startMusic = useCallback(() => {
    if (playingRef.current || userStoppedRef.current) return;
    const ctx = ensureAudioGraph();
    if (!ctx) return;

    if (ctx.state === "running") {
      beginPlaybackIfRunning();
      return;
    }

    // IMPORTANT: Call resume() synchronously (never block listener registration on it,
    // since Chromium keeps pre-gesture resume() pending until a user interaction occurs).
    if (ctx.state === "suspended") {
      void ctx
        .resume()
        .then(() => {
          beginPlaybackIfRunning();
        })
        .catch(() => {
          // Will retry cleanly on the next user gesture
        });
    }
  }, [ensureAudioGraph, beginPlaybackIfRunning]);

  // Autoplay immediately on load; attach gesture listeners synchronously so if the browser
  // blocks pre-gesture audio, the very first click, tap, or keypress unlocks it reliably.
  useEffect(() => {
    let cancelled = false;
    const unlockEvents: Array<keyof WindowEventMap> = [
      "pointerdown",
      "click",
      "touchend",
      "keydown",
    ];

    const detachUnlock = () => {
      for (const evt of unlockEvents) {
        window.removeEventListener(evt, handleFirstGesture, true);
      }
    };

    const handleFirstGesture = (event: Event) => {
      if (cancelled || userStoppedRef.current || playingRef.current) {
        detachUnlock();
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('[data-music-toggle="true"]')
      ) {
        return;
      }
      startMusic();
      // Detach once running so subsequent clicks have zero overhead
      if (ctxRef.current?.state === "running") {
        detachUnlock();
      }
    };

    // Attach listeners synchronously BEFORE attempting autoplay
    for (const evt of unlockEvents) {
      window.addEventListener(evt, handleFirstGesture, {
        capture: true,
        passive: true,
      });
    }

    startMusic();

    return () => {
      cancelled = true;
      detachUnlock();
    };
  }, [startMusic]);

  const toggleMusic = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (playingRef.current) {
      userStoppedRef.current = true;
      stopMusic();
    } else {
      userStoppedRef.current = false;
      startMusic();
    }
  };

  useEffect(() => {
    return () => {
      playingRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (ctxRef.current) {
        const ctxToClose = ctxRef.current;
        // Reset refs immediately so React 19 Strict Mode remount creates a fresh AudioContext
        ctxRef.current = null;
        masterGainRef.current = null;
        noiseBufferRef.current = null;
        void ctxToClose.close().catch(() => {});
      }
    };
  }, []);

  return (
    <button
      type="button"
      data-music-toggle="true"
      onClick={toggleMusic}
      aria-pressed={playing}
      aria-label={playing ? "Stop Christmas music" : "Play Christmas music"}
      title={playing ? "Stop Santa music" : "Play Santa music"}
      className="fixed bottom-4 right-4 z-50 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-champagne-gold/40 bg-midnight/85 px-3 text-xs font-medium text-champagne-gold shadow-[0_12px_32px_-8px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-all duration-200 hover:border-champagne-gold/75 hover:bg-midnight cursor-pointer active:scale-95 sm:bottom-6 sm:right-6 sm:px-4"
    >
      {playing ? (
        <>
          <span
            aria-hidden="true"
            className="flex h-3.5 items-end gap-[2.5px]"
          >
            <span className="h-2 w-[2.5px] animate-pulse rounded-full bg-champagne-gold" />
            <span
              className="h-3.5 w-[2.5px] animate-pulse rounded-full bg-christmas-orange"
              style={{ animationDelay: "160ms" }}
            />
            <span
              className="h-2.5 w-[2.5px] animate-pulse rounded-full bg-champagne-gold"
              style={{ animationDelay: "320ms" }}
            />
          </span>
          <span className="hidden sm:inline">Stop Music</span>
        </>
      ) : (
        <>
          <Music2 className="h-4 w-4 shrink-0 text-champagne-gold" aria-hidden="true" />
          <span className="hidden sm:inline">Santa Music</span>
          <VolumeX
            className="h-3 w-3 shrink-0 text-lavender/55 sm:hidden"
            aria-hidden="true"
          />
        </>
      )}
    </button>
  );
}
