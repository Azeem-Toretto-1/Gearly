"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react";
import { useSmoothScroll } from "@/components/animations/SmoothScrollProvider";
import LightRays from "@/components/ui/LightRays";
import { SpecularButton } from "@/components/ui/SpecularButton";
import { StarBorderButton } from "@/components/ui/StarBorderButton";
import type { ShowroomPlatformConfig } from "@/config/showroom";

export interface ShowroomOverlayProps {
  showHeroIntro: boolean;
  showWelcomeIntro: boolean;
  activePlatform: ShowroomPlatformConfig | null;
  isVisible: boolean;
  onHeroRevealComplete?: () => void;
  onScrollExplore?: () => void;
}

const WELCOME_WORDS = ["WELCOME", "TO", "GEARLY"] as const;

/**
 * Sequential HTML HUD overlay:
 * 1. Centered Hero intro + LightRays + "SCROLL TO EXPLORE" indicator
 * 2. Centered "WELCOME TO GEARLY" reveal while the showroom emerges behind it
 */
export function ShowroomOverlay({
  showHeroIntro,
  showWelcomeIntro,
  isVisible,
  onHeroRevealComplete,
  onScrollExplore,
}: ShowroomOverlayProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center">
      {/* Stage 2: Centered Hero Overlay + GEARLY LightRays + Scroll Indicator */}
      <AnimatePresence>
        {showHeroIntro && (
          <motion.div
            key="showroom-hero-intro"
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }
            }
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() => onHeroRevealComplete?.()}
            className="relative flex h-full w-full items-center justify-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_58%_42%_at_50%_18%,rgba(198,255,61,0.07),transparent_70%)]" />
              <LightRays
                raysOrigin="top-center"
                raysColor="#79DCE8"
                raysSpeed={0.75}
                lightSpread={0.55}
                rayLength={2.5}
                glow={0.42}
                haze={0.22}
                opacity={0.32}
                maxDevicePixelRatio={1}
                followMouse
                mouseInfluence={0.08}
                cursorShadow
                clickPulse
              />
            </div>

            <div className="relative z-10 mx-auto flex w-full max-w-[920px] flex-col items-center px-5 pt-12 text-center sm:px-8">
              <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#79DCE8]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#79DCE8]"
                />
                BUILT FOR THE WAY YOU PLAY
              </span>

              <h1 className="mt-5 font-display text-[clamp(3rem,6vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.025em] text-[#F5F5F5]">
                PLAY{" "}
                <span className="font-script text-[1.35em] font-normal leading-[0.8] tracking-normal text-[#F5F5F5]">
                  Different.
                </span>
                <br />
                PLAY{" "}
                <span className="font-script text-[1.35em] font-normal leading-[0.8] tracking-normal text-[#79DCE8]">
                  Better.
                </span>
              </h1>

              <p className="mt-6 max-w-[46ch] text-[clamp(1rem,1.2vw,1.15rem)] leading-relaxed text-[#9297A3]">
                Step inside the GEARLY luxury showroom. Scroll to open the doors
                and explore precision-engineered gaming gear.
              </p>

              <div className="pointer-events-auto mt-8 flex w-full flex-col items-center justify-center gap-3.5 sm:w-auto sm:flex-row sm:gap-4">
                <StarBorderButton onClick={() => scrollTo("#pc")}>
                  <span>Enter Showroom</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </StarBorderButton>

                <SpecularButton onClick={() => scrollTo("#ps5")}>
                  <span>Explore Stations</span>
                  <ArrowDown className="h-4 w-4" />
                </SpecularButton>
              </div>

              {/* Subtle Centered Scroll Indicator */}
              <button
                type="button"
                onClick={() => onScrollExplore?.()}
                aria-label="Scroll to explore showroom"
                className="pointer-events-auto mt-10 inline-flex cursor-pointer flex-col items-center gap-2 text-[#9297A3] transition-colors duration-250 hover:text-[#79DCE8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D]"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.26em]">
                  SCROLL TO EXPLORE
                </span>
                <motion.span
                  aria-hidden="true"
                  animate={
                    prefersReducedMotion ? undefined : { y: [0, 5, 0] }
                  }
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="inline-flex items-center justify-center text-[#79DCE8]"
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stage 3: Centered "WELCOME TO GEARLY" while Showroom Emerges Behind */}
      <AnimatePresence>
        {!showHeroIntro && showWelcomeIntro && (
          <motion.div
            key="showroom-welcome-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto flex w-full max-w-[920px] flex-col items-center px-5 text-center sm:px-8"
          >
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-6">
              {WELCOME_WORDS.map((word, idx) => (
                <motion.span
                  key={word}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 24, scale: 0.96 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.6,
                    delay: prefersReducedMotion ? 0 : idx * 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={
                    word === "GEARLY"
                      ? "font-display text-[clamp(2.5rem,5.8vw,4.75rem)] font-bold tracking-[0.08em] text-[#79DCE8] drop-shadow-[0_4px_24px_rgba(8,9,13,0.9)]"
                      : "font-display text-[clamp(2.5rem,5.8vw,4.75rem)] font-bold tracking-[0.08em] text-[#F5F5F5] drop-shadow-[0_4px_24px_rgba(8,9,13,0.9)]"
                  }
                >
                  {word}
                </motion.span>
              ))}
            </div>

            <motion.div
              initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.55,
                delay: prefersReducedMotion ? 0 : 0.25,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-5 h-[1px] w-28 origin-center bg-gradient-to-r from-transparent via-[#C6FF3D]/80 to-transparent"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
