"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { LoaderAnimationState } from "./LoaderModels";

const LoaderCanvas = dynamic(
  () => import("./LoaderCanvas").then((mod) => mod.LoaderCanvas),
  { ssr: false }
);

gsap.registerPlugin(useGSAP);

export interface BrandLoaderProps {
  onComplete?: () => void;
}

/**
 * Full-screen cinematic GEARLY brand loader.
 * Sequence:
 * 1. GEARLY wordmark rises from bottom to center (foreground z-20).
 * 2. "Gear Up." (left) and "Game On." (right) meet beneath the wordmark.
 * 3. Gaming Keyboard starts an infinite seamless L->R marquee behind (z-10),
 *    followed sequentially by PS5 (R->L) and Xbox Controller (T->B).
 */
export function BrandLoader({ onComplete }: BrandLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const taglineLeftRef = useRef<HTMLSpanElement>(null);
  const taglineRightRef = useRef<HTMLSpanElement>(null);

  const animStateRef = useRef<LoaderAnimationState>({
    keyboardActive: false,
    ps5Progress: 0,
    xboxProgress: 0,
  });

  const [modelsReady, setModelsReady] = useState(false);

  const handleModelsReady = useCallback(() => {
    setModelsReady(true);
  }, []);

  // Safety fallback in case a slow network delays model parsing
  useEffect(() => {
    if (modelsReady) return;
    const timer = window.setTimeout(() => {
      setModelsReady(true);
    }, 10000);
    return () => window.clearTimeout(timer);
  }, [modelsReady]);

  useGSAP(
    () => {
      if (!modelsReady) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        gsap.set(wordmarkRef.current, { y: 0, opacity: 1 });
        gsap.set([taglineLeftRef.current, taglineRightRef.current], {
          x: 0,
          opacity: 1,
        });
        onComplete?.();
        return;
      }

      const state = animStateRef.current;
      state.keyboardActive = false;
      state.ps5Progress = 0;
      state.xboxProgress = 0;

      const tl = gsap.timeline({
        onComplete: () => {
          onComplete?.();
        },
      });

      // Step 1: GEARLY rises from below the visible screen to exact center
      tl.fromTo(
        wordmarkRef.current,
        { y: "65vh", opacity: 0 },
        { y: 0, opacity: 1, duration: 1.05, ease: "power4.out" }
      );

      // Step 2: Two-part tagline enters from left & right and meets beneath GEARLY
      tl.fromTo(
        taglineLeftRef.current,
        { x: "-14vw", opacity: 0 },
        { x: 0, opacity: 1, duration: 0.75, ease: "power3.out" }
      ).fromTo(
        taglineRightRef.current,
        { x: "14vw", opacity: 0 },
        { x: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
        "<"
      );

      // Step 3a: Start infinite seamless Gaming Keyboard marquee (Left -> Right)
      tl.call(() => {
        state.keyboardActive = true;
      }).to({}, { duration: 1.15 });

      // Step 3b: PS5 crosses Right -> Left behind wordmark
      tl.to(state, {
        ps5Progress: 1,
        duration: 1.05,
        ease: "power2.inOut",
      });

      // Step 3c: Xbox Controller crosses Top -> Bottom behind wordmark
      tl.to(state, {
        xboxProgress: 1,
        duration: 1.05,
        ease: "power2.inOut",
      });
    },
    { scope: containerRef, dependencies: [modelsReady] }
  );

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#08090D] select-none"
      role="status"
      aria-live="polite"
      aria-label="GEARLY brand loader"
    >
      {/* Subtle Deep Obsidian ambient vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_50%,rgba(198,255,61,0.06)_0%,transparent_60%)]"
      />

      {/* Background 3D Layer (z-10): Products pass behind the wordmark */}
      <LoaderCanvas animState={animStateRef} onReady={handleModelsReady} />

      {/* Foreground Brand Layer (z-20): GEARLY Wordmark & Split Tagline */}
      <div className="relative z-20 flex flex-col items-center justify-center px-4 text-center">
        <h1
          ref={wordmarkRef}
          className="font-sans text-[clamp(4rem,16vw,13rem)] font-bold leading-none tracking-[-0.04em] text-[#F5F5F5] opacity-0 will-change-transform"
        >
          GEARLY
        </h1>

        <p className="mt-3 flex items-center justify-center gap-2.5 text-[clamp(0.875rem,2vw,1.35rem)] font-medium tracking-[0.22em] uppercase sm:mt-4 sm:gap-3.5">
          <span
            ref={taglineLeftRef}
            className="inline-block text-[#9297A3] opacity-0 will-change-transform"
          >
            Gear Up.
          </span>
          <span
            ref={taglineRightRef}
            className="inline-block text-[#C6FF3D] opacity-0 will-change-transform"
          >
            Game On.
          </span>
        </p>
      </div>
    </div>
  );
}
