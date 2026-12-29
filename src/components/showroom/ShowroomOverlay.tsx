"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react";
import { useSmoothScroll } from "@/components/animations/SmoothScrollProvider";
import LightRays from "@/components/ui/LightRays";
import { SpecularButton } from "@/components/ui/SpecularButton";
import { StarBorderButton } from "@/components/ui/StarBorderButton";
import type { ShowroomPlatformConfig } from "@/config/showroom";

export interface ShowroomOverlayProps {
  isNavbarComplete: boolean;
  isLightRaysReady: boolean;
  showHeroIntro: boolean;
  showWelcomeIntro: boolean;
  activePlatform: ShowroomPlatformConfig | null;
  isVisible: boolean;
  onLightRaysReady?: () => void;
  onHeroRevealComplete?: () => void;
  onScrollExplore?: () => void;
}

const WELCOME_WORDS = ["WELCOME", "TO", "GEARLY"] as const;

/**
 * Sequential HTML HUD overlay:
 * 1. Navbar loads first (isNavbarComplete)
 * 2. LightRays initializes immediately after Navbar (onLightRaysReady)
 * 3. Centered Hero content reveals after LightRays (with zero showroom behind it)
 * 4. Scroll reveals centered "WELCOME TO GEARLY" as the showroom emerges behind
 */
export function ShowroomOverlay({
  isNavbarComplete,
  isLightRaysReady,
  showHeroIntro,
  showWelcomeIntro,
  isVisible,
  onLightRaysReady,
  onHeroRevealComplete,
  onScrollExplore,
}: ShowroomOverlayProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {/* Stage 2 & 3: Solid #08090D Hero Backdrop -> LightRays -> Hero Content */}
      <AnimatePresence>
        {isNavbarComplete && showHeroIntro && (
          <motion.div
            key="showroom-hero-stage"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex items-center justify-center bg-[#08090D]"
          >
            {/* Stage 2: LightRays loads immediately after Navbar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
            >
              <LightRays
                raysOrigin="top-center"
                raysColor="#F5F5F5"
                rainbow
                raysSpeed={0.75}
                lightSpread={0.55}
                rayLength={2.5}
                glow={0.4}
                haze={0.2}
                opacity={0.34}
                maxDevicePixelRatio={1}
                intro
                followMouse
                mouseInfluence={0.08}
                cursorShadow
                clickPulse
                onReady={onLightRaysReady}
              />
            </div>

            {/* Stage 3: Hero Content appears ONLY after LightRays is ready */}
            {isLightRaysReady && (
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                onAnimationComplete={() => onHeroRevealComplete?.()}
                className="relative z-10 mx-auto flex w-full max-w-[880px] flex-col items-center px-5 pt-10 text-center sm:px-8"
              >
                <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#F5F5F5]/85">
                  <span
                    aria-hidden="true"
                    className="gearly-rainbow-bg h-1.5 w-1.5 rounded-full"
                  />
                  BUILT FOR THE WAY YOU PLAY
                </span>

                <h1 className="mt-5 font-display text-[clamp(2.85rem,6vw,5.25rem)] font-bold leading-[0.96] tracking-[-0.025em] text-[#F5F5F5]">
                  PLAY{" "}
                  <span className="font-script text-[1.35em] font-normal leading-[0.8] tracking-normal text-[#F5F5F5]">
                    Different.
                  </span>
                  <br />
                  PLAY{" "}
                  <span className="gearly-rainbow-text font-script text-[1.35em] font-normal leading-[0.8] tracking-normal">
                    Better.
                  </span>
                </h1>

                <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-[#B2B7C4] sm:text-lg">
                  Step inside the GEARLY luxury showroom. Scroll to open the
                  doors and explore precision-engineered gaming gear.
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

                {/* Subtle Centered Scroll Indicator (>= 44px touch target, no infinite bounce) */}
                <button
                  type="button"
                  onClick={() => onScrollExplore?.()}
                  aria-label="Scroll to explore showroom"
                  className="group pointer-events-auto mt-8 inline-flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-full px-5 py-2 text-[#B2B7C4] transition-colors duration-200 hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D]"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.24em]">
                    SCROLL TO EXPLORE
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-4 w-4 text-[#F5F5F5] transition-transform duration-200 group-hover:translate-y-1"
                  />
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stage 4: Centered "WELCOME TO GEARLY" while Showroom Emerges Behind */}
      <AnimatePresence>
        {!showHeroIntro && showWelcomeIntro && (
          <motion.div
            key="showroom-welcome-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex items-center justify-center px-5 sm:px-8"
          >
            <div className="mx-auto flex w-full max-w-[920px] flex-col items-center text-center">
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-6">
                {WELCOME_WORDS.map((word, idx) => (
                  <motion.span
                    key={word}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1, scale: 1 }
                        : { opacity: 0, scale: 0.94 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.55,
                      delay: prefersReducedMotion ? 0 : idx * 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={
                      word === "GEARLY"
                        ? "gearly-rainbow-text font-display text-[clamp(2.5rem,5.8vw,4.75rem)] font-bold tracking-[0.08em] drop-shadow-[0_4px_20px_rgba(8,9,13,0.85)]"
                        : "font-display text-[clamp(2.5rem,5.8vw,4.75rem)] font-bold tracking-[0.08em] text-[#F5F5F5] drop-shadow-[0_4px_20px_rgba(8,9,13,0.85)]"
                    }
                  >
                    {word}
                  </motion.span>
                ))}
              </div>

              <motion.div
                initial={
                  prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }
                }
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.5,
                  delay: prefersReducedMotion ? 0 : 0.22,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="gearly-rainbow-bg mt-5 h-[2px] w-32 origin-center rounded-full"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
