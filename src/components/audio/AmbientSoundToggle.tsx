"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

interface AmbientAudioNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  oscillators: OscillatorNode[];
  lfo: OscillatorNode;
}

const TARGET_GAIN = 0.065;
const FADE_SECONDS = 0.65;

/**
 * Subtle, luxury Web Audio API ambient showroom soundscape.
 * - OFF by default; starts only on explicit user click.
 * - Smooth fade-in and fade-out via master GainNode.
 * - Pauses when browser tab is hidden and resumes only if user enabled sound.
 * - Singleton instance per mount with full resource cleanup.
 */
export function AmbientSoundToggle() {
  const [isEnabled, setIsEnabled] = useState(false);
  const isEnabledRef = useRef(false);
  const nodesRef = useRef<AmbientAudioNodes | null>(null);
  const suspendTimerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const clearSuspendTimer = () => {
    if (suspendTimerRef.current !== null) {
      window.clearTimeout(suspendTimerRef.current);
      suspendTimerRef.current = null;
    }
  };

  const buildAudioGraph = useCallback((): AmbientAudioNodes | null => {
    if (nodesRef.current) return nodesRef.current;
    if (typeof window === "undefined") return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(340, ctx.currentTime);
    lowpass.Q.setValueAtTime(0.7, ctx.currentTime);

    // Subtle slow filter breath (LFO)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
    lfoGain.gain.setValueAtTime(90, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);

    // Warm, unobtrusive C-minor 9th pad voices (55Hz, 110Hz, 164.81Hz, 261.63Hz)
    const freqs = [65.41, 130.81, 196.0, 233.08];
    const gains = [0.42, 0.28, 0.16, 0.09];
    const oscillators: OscillatorNode[] = [];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 1.5) * 4, ctx.currentTime);
      voiceGain.gain.setValueAtTime(gains[idx], ctx.currentTime);
      osc.connect(voiceGain);
      voiceGain.connect(lowpass);
      osc.start();
      oscillators.push(osc);
    });

    lfo.start();
    lowpass.connect(masterGain);
    masterGain.connect(ctx.destination);

    const created: AmbientAudioNodes = { ctx, masterGain, oscillators, lfo };
    nodesRef.current = created;
    return created;
  }, []);

  const fadeIn = useCallback(async () => {
    clearSuspendTimer();
    const nodes = buildAudioGraph();
    if (!nodes) return;

    if (nodes.ctx.state === "suspended") {
      await nodes.ctx.resume();
    }

    const now = nodes.ctx.currentTime;
    nodes.masterGain.gain.cancelScheduledValues(now);
    nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
    nodes.masterGain.gain.linearRampToValueAtTime(
      TARGET_GAIN,
      now + FADE_SECONDS
    );
  }, [buildAudioGraph]);

  const fadeOut = useCallback((suspendAfter = true) => {
    clearSuspendTimer();
    const nodes = nodesRef.current;
    if (!nodes) return;

    const now = nodes.ctx.currentTime;
    nodes.masterGain.gain.cancelScheduledValues(now);
    nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
    nodes.masterGain.gain.linearRampToValueAtTime(0, now + FADE_SECONDS);

    if (suspendAfter) {
      suspendTimerRef.current = window.setTimeout(() => {
        if (!isEnabledRef.current || document.hidden) {
          void nodes.ctx.suspend();
        }
      }, FADE_SECONDS * 1000 + 60);
    }
  }, []);

  const handleToggle = () => {
    const next = !isEnabledRef.current;
    isEnabledRef.current = next;
    setIsEnabled(next);
    if (next) {
      void fadeIn();
    } else {
      fadeOut(true);
    }
  };

  // Pause when browser tab becomes hidden, resume only if user enabled sound
  useEffect(() => {
    const onVisibilityChange = () => {
      if (!isEnabledRef.current) return;
      if (document.hidden) {
        fadeOut(true);
      } else {
        void fadeIn();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearSuspendTimer();
      const nodes = nodesRef.current;
      if (nodes) {
        nodes.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            // ignore already stopped
          }
        });
        try {
          nodes.lfo.stop();
        } catch {
          // ignore
        }
        void nodes.ctx.close();
        nodesRef.current = null;
      }
    };
  }, [fadeIn, fadeOut]);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isEnabled}
      aria-label={isEnabled ? "Mute ambient showroom sound" : "Enable ambient showroom sound"}
      className={cn(
        "fixed right-4 bottom-4 z-40 inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] backdrop-blur-xl transition-[border-color,background-color,color,box-shadow] duration-250 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D] sm:right-6 sm:bottom-6",
        isEnabled
          ? "border-white/[0.32] bg-[#111319]/92 text-[#F5F5F5] shadow-[0_12px_32px_-12px_rgba(255,255,255,0.18)]"
          : "border-white/[0.12] bg-[#08090D]/85 text-[#A1A7B3] hover:border-white/[0.28] hover:text-[#F5F5F5]"
      )}
    >
      {isEnabled ? (
        <Volume2 className="h-3.5 w-3.5 text-[#F5F5F5]" aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
      )}

      <span>{isEnabled ? "Sound On" : "Sound Off"}</span>

      {/* Subtle equalizer bars when active */}
      <span aria-hidden="true" className="inline-flex h-3 items-end gap-[2px]">
        {[0, 1, 2].map((bar) => (
          <span
            key={bar}
            style={
              isEnabled && !prefersReducedMotion
                ? { animationDelay: `${bar * 160}ms` }
                : undefined
            }
            className={cn(
              "w-[2px] rounded-full transition-all duration-300",
              isEnabled
                ? prefersReducedMotion
                  ? "gearly-rainbow-bg h-2"
                  : "gearly-rainbow-bg h-2.5 animate-pulse"
                : "h-1 bg-white/25"
            )}
          />
        ))}
      </span>
    </button>
  );
}
