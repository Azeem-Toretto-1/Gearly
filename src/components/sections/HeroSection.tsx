"use client";

import { useRef, useState, type HTMLAttributes, type RefObject } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { useIntroSequence } from "@/components/animations/IntroSequenceProvider";
import LightRays from "@/components/ui/LightRays";
import { SpecularButton } from "@/components/ui/SpecularButton";
import { StarBorderButton } from "@/components/ui/StarBorderButton";

const HeroPcCanvas = dynamic(
  () => import("@/components/three/HeroPcCanvas").then((mod) => mod.HeroPcCanvas),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface HeroSectionProps {
  /** Optional external slot ref when driven by SharedPcStage */
  visualSlotRef?: RefObject<HTMLDivElement | null>;
  dragHandlers?: HTMLAttributes<HTMLDivElement>;
  onRevealComplete?: () => void;
}

/**
 * Two-column responsive GEARLY homepage Hero Section with React Bits LightRays,
 * GSAP ScrollReveal, StarBorder & Specular CTAs, and floating 3D Custom Gaming PC.
 */
export function HeroSection({
  visualSlotRef,
  dragHandlers,
  onRevealComplete,
}: HeroSectionProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isFloatingActive, setIsFloatingActive] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { isNavbarComplete, isLightRaysReady, markLightRaysReady } =
    useIntroSequence();

  useGSAP(
    () => {
      if (!isNavbarComplete || !isLightRaysReady) return;
      const section = sectionRef.current;
      if (!section) return;

      const leftEls = [
        "[data-hero-eyebrow]",
        "[data-hero-heading]",
        "[data-hero-description]",
        "[data-hero-ctas]",
      ];

      if (prefersReducedMotion) {
        gsap.set([...leftEls, "[data-hero-visual]"], {
          opacity: 1,
          y: 0,
          scale: 1,
        });
        onRevealComplete?.();
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          once: true,
        },
        onComplete: () => {
          setIsFloatingActive(true);
          onRevealComplete?.();
        },
      });

      tl.fromTo(
        leftEls,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.11,
          ease: "power3.out",
          clearProps: "transform",
        }
      ).fromTo(
        "[data-hero-visual]",
        { opacity: 0, y: 24, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.0,
          ease: "power3.out",
          clearProps: "transform",
        },
        "<+0.12"
      );
    },
    {
      scope: sectionRef,
      dependencies: [
        isNavbarComplete,
        isLightRaysReady,
        prefersReducedMotion,
        onRevealComplete,
      ],
    }
  );

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="GEARLY Hero"
      className="relative flex min-h-[100svh] w-full items-center overflow-x-clip bg-[#08090D] pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-28 lg:pb-14"
    >
      {/* React Bits LightRays WebGL2 Background (initialized after Navbar completes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {isNavbarComplete && (
          <LightRays
            raysOrigin="top-center"
            raysColor="#C6FF3D"
            raysSpeed={0.85}
            lightSpread={0.55}
            rayLength={2.8}
            glow={0.5}
            haze={0.28}
            opacity={0.42}
            maxDevicePixelRatio={1}
            intro
            followMouse
            mouseInfluence={0.1}
            cursorShadow
            clickPulse
            onReady={markLightRaysReady}
          />
        )}
      </div>

      {/* Balanced Two-Column Content */}
      <div className="relative z-30 mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Eyebrow, Heading, Description, CTAs */}
          <div className="flex flex-col items-start gap-6 lg:col-span-6 lg:gap-7">
            <span
              data-hero-eyebrow
              className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#79DCE8] opacity-0"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#79DCE8]"
              />
              BUILT FOR THE WAY YOU PLAY
            </span>

            <h1
              data-hero-heading
              className="font-display text-[clamp(2.75rem,5.4vw,4.75rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#F5F5F5] opacity-0"
            >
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

            <p
              data-hero-description
              className="max-w-[46ch] text-[clamp(1rem,1.2vw,1.15rem)] leading-relaxed text-[#9297A3] opacity-0"
            >
              From powerful gaming setups to precision-crafted accessories, find
              the gear that makes every session yours.
            </p>

            <div
              data-hero-ctas
              className="flex w-full flex-col gap-3.5 pt-2 opacity-0 sm:w-auto sm:flex-row sm:items-center sm:gap-4"
            >
              <StarBorderButton>
                <span>Explore Collection</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </StarBorderButton>

              <SpecularButton>
                <span>Discover Our Gear</span>
              </SpecularButton>
            </div>
          </div>

          {/* Right Column: Custom Gaming PC 3D Model Only */}
          <div
            ref={visualSlotRef}
            data-hero-visual
            aria-label="Drag to rotate 3D Gaming PC"
            className="relative h-[360px] w-full cursor-grab touch-none select-none opacity-0 active:cursor-grabbing sm:h-[440px] md:h-[500px] lg:col-span-6 lg:h-[560px] xl:h-[620px]"
            {...dragHandlers}
          >
            {!visualSlotRef && (
              <HeroPcCanvas isFloatingActive={isFloatingActive} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
