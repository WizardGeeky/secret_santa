"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Music2, VolumeX } from "lucide-react";

/**
 * Pure Web Audio API Christmas music-box + sleigh-bell synthesizer.
 * Zero external audio files, zero broken URLs, zero copyright issues.
 * Autoplays a gentle, looping public-domain "Jingle Bells" arrangement by default
 * (unlocking automatically on the first click, tap, or keypress if the browser
 * blocks pre-gesture audio) and lets the user turn it off or back on at any time.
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
  const [userStopped, setUserStopped] = useState(false);
  const [awaitingGesture, setAwaitingGesture] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const stateListenerRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<number | null>(null);
  const suspendTimerRef = useRef<number | null>(null);
  const blockedHintTimerRef = useRef<number | null>(null);
  const stepRef = useRef(0);
  const barRef = useRef(0);
  const playingRef = useRef(false);
  const userStoppedRef = useRef(false);
  const attachUnlockRef = useRef<() => void>(() => {});
  const detachUnlockRef = useRef<() => void>(() => {});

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

  const clearBlockedHintTimer = useCallback(() => {
    if (blockedHintTimerRef.current !== null) {
      window.clearTimeout(blockedHintTimerRef.current);
      blockedHintTimerRef.current = null;
    }
  }, []);

  const clearSuspendTimer = useCallback(() => {
    if (suspendTimerRef.current !== null) {
      window.clearTimeout(suspendTimerRef.current);
      suspendTimerRef.current = null;
    }
  }, []);

  const stopMusic = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    clearBlockedHintTimer();
    clearSuspendTimer();
    detachUnlockRef.current();

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master && ctx.state !== "closed") {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.setTargetAtTime(0.0001, now, 0.04);

      suspendTimerRef.current = window.setTimeout(() => {
        suspendTimerRef.current = null;
        if (
          !playingRef.current &&
          ctxRef.current === ctx &&
          ctx.state === "running"
        ) {
          void ctx.suspend().catch(() => {});
        }
      }, 240);
    }
  }, [clearBlockedHintTimer, clearSuspendTimer]);

  const scheduleNextRef = useRef<() => void>(() => {});

  useEffect(() => {
    scheduleNextRef.current = () => {
      const ctx = ctxRef.current;
      if (!playingRef.current || !ctx || ctx.state !== "running") return;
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

  const unlockAudioSynchronously = useCallback((ctx: AudioContext) => {
    // Playing a 1-sample silent buffer inside a click/touchend gesture
    // reliably unlocks Web Audio on iOS Safari / WebKit.
    try {
      const silentBuffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      const source = ctx.createBufferSource();
      source.buffer = silentBuffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore if buffer playback cannot start yet
    }
  }, []);

  const beginPlaybackIfRunning = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return false;
    if (ctx.state !== "running" || userStoppedRef.current || playingRef.current) {
      return false;
    }

    clearSuspendTimer();
    clearBlockedHintTimer();

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.setTargetAtTime(0.75, now, 0.08);

    playingRef.current = true;
    setPlaying(true);
    setAwaitingGesture(false);
    detachUnlockRef.current();
    scheduleNextRef.current();
    return true;
  }, [clearSuspendTimer, clearBlockedHintTimer]);

  const ensureAudioGraph = useCallback((): AudioContext | null => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctxRef.current || ctxRef.current.state === "closed") {
      if (ctxRef.current && stateListenerRef.current) {
        ctxRef.current.removeEventListener("statechange", stateListenerRef.current);
        stateListenerRef.current = null;
      }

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

      const handleStateChange = () => {
        if (ctxRef.current !== ctx) return;
        if (ctx.state === "running") {
          beginPlaybackIfRunning();
          return;
        }
        if (userStoppedRef.current) return;
        if (playingRef.current) {
          playingRef.current = false;
          if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
          }
          setPlaying(false);
          setAwaitingGesture(true);
          attachUnlockRef.current();
        }
      };

      ctx.addEventListener("statechange", handleStateChange);
      ctxRef.current = ctx;
      masterGainRef.current = master;
      stateListenerRef.current = handleStateChange;
      noiseBufferRef.current = null;
    }

    return ctxRef.current;
  }, [beginPlaybackIfRunning]);

  const startMusic = useCallback(
    (fromGesture = false) => {
      if (playingRef.current || userStoppedRef.current) return;
      clearSuspendTimer();

      const ctx = ensureAudioGraph();
      if (!ctx) return;

      if (ctx.state === "running") {
        beginPlaybackIfRunning();
        return;
      }

      if (fromGesture) {
        unlockAudioSynchronously(ctx);
      }

      // IMPORTANT: Call resume() without blocking listener registration,
      // since Chromium keeps pre-gesture resume() pending until a user gesture occurs.
      // Checking !== "closed" also handles iOS Safari's "interrupted" state.
      if (ctx.state !== "closed") {
        try {
          const maybePromise = ctx.resume();
          if (maybePromise && typeof maybePromise.then === "function") {
            void maybePromise
              .then(() => {
                beginPlaybackIfRunning();
              })
              .catch(() => {
                if (
                  !userStoppedRef.current &&
                  !playingRef.current &&
                  ctxRef.current === ctx
                ) {
                  setAwaitingGesture(true);
                }
              });
          }
        } catch {
          if (!userStoppedRef.current && !playingRef.current) {
            setAwaitingGesture(true);
          }
        }
      }
    },
    [
      clearSuspendTimer,
      ensureAudioGraph,
      beginPlaybackIfRunning,
      unlockAudioSynchronously,
    ]
  );

  // Autoplay immediately on load; attach gesture listeners synchronously so if the browser
  // blocks pre-gesture audio, the very first click, tap, or keypress unlocks it reliably.
  useEffect(() => {
    let cancelled = false;
    let unlockAttached = false;
    const unlockEvents: Array<keyof WindowEventMap> = [
      "pointerdown",
      "mousedown",
      "touchend",
      "click",
      "keydown",
    ];

    const detachUnlock = () => {
      if (!unlockAttached) return;
      unlockAttached = false;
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
      startMusic(true);
    };

    const attachUnlock = () => {
      if (cancelled || unlockAttached || userStoppedRef.current) return;
      unlockAttached = true;
      for (const evt of unlockEvents) {
        window.addEventListener(evt, handleFirstGesture, {
          capture: true,
          passive: true,
        });
      }
    };

    const handleVisibilityChange = () => {
      if (
        cancelled ||
        userStoppedRef.current ||
        document.visibilityState !== "visible"
      ) {
        return;
      }
      const ctx = ctxRef.current;
      if (
        !playingRef.current &&
        ctx &&
        ctx.state !== "running" &&
        ctx.state !== "closed"
      ) {
        attachUnlock();
        startMusic(false);
      }
    };

    attachUnlockRef.current = attachUnlock;
    detachUnlockRef.current = detachUnlock;

    // Attach listeners synchronously BEFORE attempting autoplay
    attachUnlock();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    startMusic(false);

    // Show a subtle "Tap for Music" cue only if autoplay hasn't started shortly after mount
    blockedHintTimerRef.current = window.setTimeout(() => {
      blockedHintTimerRef.current = null;
      if (cancelled || userStoppedRef.current || playingRef.current) return;

      const hasAudioCtx = Boolean(
        window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
      );
      if (!hasAudioCtx) {
        detachUnlock();
        setUnsupported(true);
        return;
      }

      if (ctxRef.current?.state !== "running") {
        setAwaitingGesture(true);
      }
    }, 150);

    return () => {
      cancelled = true;
      playingRef.current = false;
      clearBlockedHintTimer();
      clearSuspendTimer();
      detachUnlock();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      attachUnlockRef.current = () => {};
      detachUnlockRef.current = () => {};

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (ctxRef.current) {
        const ctxToClose = ctxRef.current;
        if (stateListenerRef.current) {
          ctxToClose.removeEventListener("statechange", stateListenerRef.current);
          stateListenerRef.current = null;
        }
        // Reset refs immediately so React 19 Strict Mode remount creates a fresh AudioContext
        ctxRef.current = null;
        masterGainRef.current = null;
        noiseBufferRef.current = null;
        void ctxToClose.close().catch(() => {});
      }
    };
  }, [startMusic, clearBlockedHintTimer, clearSuspendTimer]);

  const toggleMusic = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (playingRef.current) {
      userStoppedRef.current = true;
      setUserStopped(true);
      setAwaitingGesture(false);
      stopMusic();
    } else {
      userStoppedRef.current = false;
      setUserStopped(false);
      setAwaitingGesture(false);
      startMusic(true);
    }
  };

  if (unsupported) {
    return null;
  }

  const showTapHint = !playing && awaitingGesture && !userStopped;

  const ariaLabel = playing
    ? "Turn off Secret Santa music"
    : showTapHint
    ? "Play Secret Santa music (tap to start)"
    : "Turn on Secret Santa music";

  const title = playing
    ? "Turn off Secret Santa music"
    : showTapHint
    ? "Click anywhere or tap here to play the Secret Santa song"
    : "Turn on Secret Santa music";

  return (
    <button
      type="button"
      data-music-toggle="true"
      onClick={toggleMusic}
      aria-pressed={playing}
      aria-label={ariaLabel}
      title={title}
      className={`fixed bottom-4 right-4 z-50 inline-flex h-11 items-center justify-center gap-2 rounded-full border px-3 text-xs font-medium shadow-[0_12px_32px_-8px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-all duration-200 cursor-pointer active:scale-95 sm:bottom-6 sm:right-6 sm:px-4 ${
        playing
          ? "border-champagne-gold/55 bg-midnight/90 text-champagne-gold hover:border-champagne-gold/85 hover:bg-midnight"
          : showTapHint
          ? "border-champagne-gold/65 bg-midnight/90 text-champagne-gold hover:border-champagne-gold hover:bg-midnight"
          : userStopped
          ? "border-lavender/25 bg-midnight/80 text-lavender/80 hover:border-champagne-gold/55 hover:bg-midnight hover:text-champagne-gold"
          : "border-champagne-gold/40 bg-midnight/85 text-champagne-gold hover:border-champagne-gold/75 hover:bg-midnight"
      }`}
    >
      {showTapHint && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-0.5 rounded-full border border-champagne-gold/50 opacity-45 motion-safe:animate-ping"
          style={{ animationDuration: "2.6s" }}
        />
      )}

      {playing ? (
        <>
          <span
            aria-hidden="true"
            className="flex h-3.5 items-end gap-[2.5px]"
          >
            <span className="h-2 w-[2.5px] rounded-full bg-champagne-gold motion-safe:animate-pulse" />
            <span
              className="h-3.5 w-[2.5px] rounded-full bg-christmas-orange motion-safe:animate-pulse"
              style={{ animationDelay: "160ms" }}
            />
            <span
              className="h-2.5 w-[2.5px] rounded-full bg-champagne-gold motion-safe:animate-pulse"
              style={{ animationDelay: "320ms" }}
            />
          </span>
          <span className="sm:hidden">Off</span>
          <span className="hidden sm:inline">Stop Music</span>
        </>
      ) : showTapHint ? (
        <>
          <Music2
            className="h-4 w-4 shrink-0 text-champagne-gold"
            aria-hidden="true"
          />
          <span className="sm:hidden">Play</span>
          <span className="hidden sm:inline">Tap for Music</span>
        </>
      ) : userStopped ? (
        <>
          <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Play Music</span>
        </>
      ) : (
        <>
          <Music2
            className="h-4 w-4 shrink-0 text-champagne-gold"
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Santa Music</span>
        </>
      )}
    </button>
  );
}
