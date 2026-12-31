"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Play, FastForward } from "lucide-react";
import { useIntroSequence } from "@/components/animations/IntroSequenceProvider";

const INTRO_VIDEO_SRC = "/videos/gearly-intro.mp4";
const EXIT_DURATION_MS = 900;

/**
 * Full-screen cinematic GEARLY opening video trailer.
 * - Plays BEFORE the original GearlyPreloader begins
 * - Attempts autoplay with embedded audio; falls back to an elegant PLAY INTRO trigger
 *   if browser autoplay policy blocks unmuted playback
 * - Provides a subtle Skip Intro control on desktop and mobile
 * - Exits with a smooth upward curtain lift before mounting the original preloader
 * - Releases video resources cleanly after completion
 */
export function CinematicVideoIntro() {
  const { isIntroComplete, markIntroComplete } = useIntroSequence();
  const prefersReducedMotion = useReducedMotion();

  const videoRef = useRef<HTMLVideoElement>(null);
  const didStartExitRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const [needsUserPlay, setNeedsUserPlay] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const releaseVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
  }, []);

  const triggerExit = useCallback(() => {
    if (didStartExitRef.current) return;
    didStartExitRef.current = true;
    setNeedsUserPlay(false);

    // Pause audio cleanly as the curtain starts lifting
    videoRef.current?.pause();
    setIsExiting(true);

    const delay = prefersReducedMotion ? 120 : EXIT_DURATION_MS;
    exitTimerRef.current = window.setTimeout(() => {
      releaseVideo();
      markIntroComplete();
    }, delay);
  }, [markIntroComplete, prefersReducedMotion, releaseVideo]);

  // Lock page scrolling (native + Lenis wheel/touch/keyboard) while intro is active
  useEffect(() => {
    if (isIntroComplete) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const blockWheelOrTouch = (e: Event) => {
      e.preventDefault();
    };
    const blockScrollKeys = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === " "
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", blockWheelOrTouch, { passive: false });
    window.addEventListener("touchmove", blockWheelOrTouch, { passive: false });
    window.addEventListener("keydown", blockScrollKeys);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("wheel", blockWheelOrTouch);
      window.removeEventListener("touchmove", blockWheelOrTouch);
      window.removeEventListener("keydown", blockScrollKeys);
    };
  }, [isIntroComplete]);

  // Attempt autoplay with audio on mount; gracefully show PLAY INTRO if blocked
  useEffect(() => {
    if (isIntroComplete) return;

    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.volume = 1;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setNeedsUserPlay(false);
        })
        .catch(() => {
          setNeedsUserPlay(true);
        });
    }

    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [isIntroComplete]);

  const handleManualPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.volume = 1;
    video
      .play()
      .then(() => {
        setNeedsUserPlay(false);
      })
      .catch(() => {
        // Fallback if device still restricts audio playback
        video.muted = true;
        video
          .play()
          .then(() => setNeedsUserPlay(false))
          .catch(() => triggerExit());
      });
  }, [triggerExit]);

  if (isIntroComplete) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="GEARLY Cinematic Introduction"
      initial={{ y: "0%" }}
      animate={{ y: isExiting ? "-100%" : "0%" }}
      transition={{
        duration: prefersReducedMotion ? 0.12 : 0.88,
        ease: [0.76, 0, 0.24, 1],
      }}
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-[#08090D] will-change-transform select-none"
    >
      <video
        ref={videoRef}
        src={INTRO_VIDEO_SRC}
        playsInline
        preload="metadata"
        controls={false}
        disablePictureInPicture
        onEnded={triggerExit}
        onError={triggerExit}
        className="h-full w-full object-contain md:object-cover"
      />

      {/* Minimal autoplay-blocked fallback trigger */}
      {needsUserPlay && !isExiting && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#08090D]/55 px-6 text-center backdrop-blur-[2px]">
          <button
            type="button"
            onClick={handleManualPlay}
            className="group relative inline-flex min-h-[52px] cursor-pointer items-center justify-center overflow-hidden rounded-full p-[1.5px] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[260%] w-[260%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_180deg,#ff4d5a_210deg,#ff942e_235deg,#ffd93d_260deg,#38e07b_285deg,#3b82f6_310deg,#6366f1_330deg,#a855f7_350deg,transparent_360deg)] animate-[gearly-star-orbit_5.2s_linear_infinite] motion-reduce:animate-none"
            />
            <span className="relative z-10 inline-flex h-[49px] items-center gap-3 rounded-full bg-[#08090D]/92 px-8 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#F5F5F5] transition-colors duration-200 group-hover:bg-[#111319]">
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Play Intro</span>
            </span>
          </button>
        </div>
      )}

      {/* Subtle Skip Intro control (accessible on desktop & mobile touch) */}
      {!isExiting && (
        <button
          type="button"
          onClick={triggerExit}
          aria-label="Skip introduction video"
          className="fixed right-4 bottom-4 z-10 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/[0.16] bg-[#08090D]/75 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#E2E6EE] backdrop-blur-md transition-[border-color,color,background-color] duration-200 hover:border-white/[0.45] hover:bg-[#111319]/90 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] sm:right-6 sm:bottom-6"
        >
          <span>Skip Intro</span>
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </motion.div>
  );
}
