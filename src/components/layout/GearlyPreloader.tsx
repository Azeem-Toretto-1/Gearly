"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useIntroSequence } from "@/components/animations/IntroSequenceProvider";
import { SHOWROOM_ASSETS, SHOWROOM_PLATFORMS } from "@/config/showroom";

const PRELOADER_LINEUP = SHOWROOM_PLATFORMS.map((p, idx) => ({
  id: p.id,
  index: String(idx + 1).padStart(2, "0"),
  title: p.title,
  eyebrow: p.eyebrow.split("//")[1]?.trim() || "HARDWARE",
}));

const CRITICAL_GLB_ASSETS = [
  { url: SHOWROOM_ASSETS.entranceDoor, weight: 0.15 },
  { url: SHOWROOM_ASSETS.pc, weight: 0.5 },
] as const;

const SAFETY_TIMEOUT_MS = 6500;
const MIN_CINEMATIC_MS = 1850;

/**
 * Full-screen luxury GEARLY opening preloader.
 * - Tracks real critical asset progress (DOM, fonts, brand logo, entrance door & flagship PC GLBs)
 * - Animates GEARLY logo from above, "Gear Up." from left, "Game On." from right
 * - Parades all 6 showroom products sequentially left-to-right behind the brand lockup
 * - Reuses the browser HTTP cache without mounting a duplicate R3F <Canvas>
 * - Smoothly fades out into the existing Navbar -> LightRays -> Hero sequence
 */
export function GearlyPreloader() {
  const { isIntroComplete, isPreloaderComplete, markPreloaderComplete } =
    useIntroSequence();
  const prefersReducedMotion = useReducedMotion();

  const [displayPct, setDisplayPct] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const didCompleteRef = useRef(false);

  // Cycle the 6 real showroom product names smoothly left-to-right
  useEffect(() => {
    if (!isIntroComplete || isPreloaderComplete || prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % PRELOADER_LINEUP.length);
    }, 360);
    return () => window.clearInterval(interval);
  }, [isIntroComplete, isPreloaderComplete, prefersReducedMotion]);

  // Real critical-asset loading tracker with graceful fallback & safety timeout
  useEffect(() => {
    if (!isIntroComplete || isPreloaderComplete) return;

    const controller = new AbortController();
    const startTime = performance.now();
    let domWeight = 0;
    let fontsWeight = 0;
    let logoWeight = 0;
    const glbWeights = CRITICAL_GLB_ASSETS.map(() => 0);

    const recomputeTarget = () => {
      const glbTotal = glbWeights.reduce((acc, v) => acc + v, 0);
      const total = Math.min(1, domWeight + fontsWeight + logoWeight + glbTotal);
      targetProgressRef.current = Math.max(targetProgressRef.current, total);
    };

    // 1. DOM ready (10%)
    if (document.readyState === "complete" || document.readyState === "interactive") {
      domWeight = 0.1;
      recomputeTarget();
    } else {
      const onDomReady = () => {
        domWeight = 0.1;
        recomputeTarget();
      };
      document.addEventListener("DOMContentLoaded", onDomReady, { once: true });
    }

    // 2. Webfonts ready (15%)
    const fontsTask = (
      document.fonts?.ready ?? Promise.resolve()
    ).then(() => {
      fontsWeight = 0.15;
      recomputeTarget();
    });

    // 3. Brand logo image (10%)
    const logoTask = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        logoWeight = 0.1;
        recomputeTarget();
        resolve();
      };
      img.onerror = () => {
        logoWeight = 0.1;
        recomputeTarget();
        resolve();
      };
      img.src = "/images/gearly-logo.png";
    });

    // 4. Critical showroom GLBs streamed with real byte progress (warms HTTP cache)
    const glbTasks = CRITICAL_GLB_ASSETS.map(async (asset, idx) => {
      try {
        const res = await fetch(asset.url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const contentLength = Number(res.headers.get("content-length") || 0);
        if (res.body && contentLength > 0) {
          const reader = res.body.getReader();
          let loaded = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            loaded += value.byteLength;
            glbWeights[idx] =
              asset.weight * Math.min(1, loaded / contentLength);
            recomputeTarget();
          }
        } else {
          await res.arrayBuffer();
        }
        glbWeights[idx] = asset.weight;
        recomputeTarget();
      } catch {
        // Graceful degradation: never hang the preloader on optional/network failures
        glbWeights[idx] = asset.weight;
        recomputeTarget();
      }
    });

    let allReady = false;
    Promise.allSettled([fontsTask, logoTask, ...glbTasks]).then(() => {
      targetProgressRef.current = 1;
      allReady = true;
    });

    // Hard safety cap so the loader can never become permanently stuck
    const safetyTimer = window.setTimeout(() => {
      targetProgressRef.current = 1;
      allReady = true;
    }, SAFETY_TIMEOUT_MS);

    let rafId = 0;
    let exitTimer = 0;
    let lastInt = -1;

    const tick = () => {
      const target = targetProgressRef.current;
      const cur = currentProgressRef.current;
      const step = prefersReducedMotion ? 1 : 0.12;
      const next = cur + (target - cur) * step;
      currentProgressRef.current =
        Math.abs(target - next) < 0.002 ? target : next;

      const pct = Math.round(currentProgressRef.current * 100);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${currentProgressRef.current.toFixed(4)})`;
      }
      if (pct !== lastInt) {
        lastInt = pct;
        setDisplayPct(pct);
      }

      const elapsed = performance.now() - startTime;
      const minWaitSatisfied = prefersReducedMotion || elapsed >= MIN_CINEMATIC_MS;

      if (
        allReady &&
        currentProgressRef.current >= 0.999 &&
        minWaitSatisfied &&
        !didCompleteRef.current
      ) {
        didCompleteRef.current = true;
        setDisplayPct(100);
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = "scaleX(1)";
        }
        setIsExiting(true);
        exitTimer = window.setTimeout(
          () => {
            markPreloaderComplete();
          },
          prefersReducedMotion ? 60 : 580
        );
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      controller.abort();
      window.clearTimeout(safetyTimer);
      window.clearTimeout(exitTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [
    isIntroComplete,
    isPreloaderComplete,
    markPreloaderComplete,
    prefersReducedMotion,
  ]);

  if (!isIntroComplete || isPreloaderComplete) return null;

  const currentProduct = PRELOADER_LINEUP[activeSlideIdx];

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Loading GEARLY Showroom: ${displayPct}%`}
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{
        duration: prefersReducedMotion ? 0.05 : 0.55,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#08090D] text-[#F5F5F5] select-none"
    >
      {/* Subtle architectural vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(255,255,255,0.045)_0%,rgba(8,9,13,0)_62%)]"
      />

      {/* C. Sequential Background Product Parade (LEFT -> RIGHT) */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <motion.div
            key={currentProduct.id}
            initial={{ x: "-48vw", opacity: 0, scale: 0.92 }}
            animate={{ x: "0vw", opacity: 0.16, scale: 1 }}
            exit={{ x: "48vw", opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center whitespace-nowrap"
          >
            <span className="font-mono text-xs tracking-[0.38em] text-[#F5F5F5]/70">
              {currentProduct.index} / 06 — {currentProduct.eyebrow}
            </span>
            <span className="mt-2 font-display text-[clamp(3.2rem,14vw,12rem)] font-bold leading-none tracking-[0.06em] text-transparent [-webkit-text-stroke:1.5px_rgba(245,245,245,0.55)]">
              {currentProduct.title}
            </span>
          </motion.div>
        </div>
      )}

      {/* A & B. Main Center Brand Lockup */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* A. GEARLY Logo descending smoothly from above */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: -110, scale: 0.94 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.85,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="flex flex-col items-center gap-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/gearly-logo.png"
            alt=""
            aria-hidden="true"
            width={64}
            height={48}
            className="h-10 w-auto object-contain brightness-0 invert sm:h-12"
          />
          <h1 className="font-display text-[clamp(3rem,9.5vw,6.8rem)] font-bold leading-none tracking-[0.22em] text-[#F5F5F5] pl-[0.22em]">
            GEARLY
          </h1>
        </motion.div>

        {/* B. Tagline halves entering from LEFT and RIGHT */}
        <div className="mt-5 flex items-center justify-center gap-2.5 overflow-hidden text-[clamp(0.85rem,2.1vw,1.15rem)] font-mono uppercase tracking-[0.26em] sm:gap-3.5">
          <motion.span
            initial={
              prefersReducedMotion
                ? { opacity: 1, x: 0 }
                : { opacity: 0, x: -64 }
            }
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.72,
              delay: prefersReducedMotion ? 0 : 0.28,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-[#F5F5F5]"
          >
            Gear Up.
          </motion.span>
          <motion.span
            initial={
              prefersReducedMotion
                ? { opacity: 1, x: 0 }
                : { opacity: 0, x: 64 }
            }
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.72,
              delay: prefersReducedMotion ? 0 : 0.28,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="gearly-rainbow-text font-semibold"
          >
            Game On.
          </motion.span>
        </div>
      </div>

      {/* D. Large Elegant Bottom-Right Percentage Counter & Rainbow Bar */}
      <div className="fixed right-6 bottom-6 z-20 flex flex-col items-end sm:right-10 sm:bottom-9">
        <span className="font-display text-[clamp(3.2rem,8vw,6.2rem)] font-bold leading-none tracking-[-0.03em] text-[#F5F5F5] tabular-nums">
          {String(displayPct).padStart(2, "0")}
          <span className="ml-0.5 text-[0.42em] font-medium text-[#A0A6B2]">
            %
          </span>
        </span>
        <div className="mt-2.5 h-[2px] w-36 overflow-hidden rounded-full bg-white/10 sm:w-52">
          <div
            ref={progressBarRef}
            style={{ transform: "scaleX(0)" }}
            className="gearly-rainbow-bg h-full w-full origin-left"
          />
        </div>
      </div>
    </motion.div>
  );
}
