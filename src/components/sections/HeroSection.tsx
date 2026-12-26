"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { SpecularButton } from "@/components/ui/SpecularButton";
import { StarBorderButton } from "@/components/ui/StarBorderButton";

const HeroPcCanvas = dynamic(
  () => import("@/components/three/HeroPcCanvas").then((mod) => mod.HeroPcCanvas),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Two-column responsive GEARLY homepage Hero Section with GSAP ScrollReveal,
 * interactive StarBorder & Specular CTAs, and floating 3D Gaming PC showcase.
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isFloatingActive, setIsFloatingActive] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useGSAP(
    () => {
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
        },
      });

      tl.fromTo(
        leftEls,
        { opacity: 0, y: 26 },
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
    { scope: sectionRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="GEARLY Hero"
      className="relative flex min-h-[100svh] w-full items-center overflow-x-clip bg-[#08090D] pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-24 lg:pb-12"
    >
      {/* Restrained studio ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute top-1/2 right-[-12%] h-[460px] w-[460px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(198,255,61,0.08)_0%,rgba(198,255,61,0)_68%)] blur-2xl lg:right-[4%] lg:h-[640px] lg:w-[640px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(25,28,36,0.45),transparent_52%)]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Content & CTAs */}
          <div className="flex flex-col items-start gap-6 lg:col-span-6">
            <span
              data-hero-eyebrow
              className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#C6FF3D] opacity-0"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#C6FF3D]"
              />
              BUILT FOR THE WAY YOU PLAY
            </span>

            <h1
              data-hero-heading
              className="font-sans text-[clamp(2.65rem,6vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.035em] text-[#F5F5F5] opacity-0"
            >
              PLAY DIFFERENT.
              <br />
              PLAY BETTER.
            </h1>

            <p
              data-hero-description
              className="max-w-lg text-[clamp(1rem,1.25vw,1.1875rem)] leading-relaxed text-[#9297A3] opacity-0"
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

          {/* Right Column: Interactive 3D Gaming PC */}
          <div
            data-hero-visual
            className="relative h-[340px] w-full opacity-0 sm:h-[430px] md:h-[490px] lg:col-span-6 lg:h-[580px] xl:h-[640px]"
          >
            <HeroPcCanvas isFloatingActive={isFloatingActive} />
          </div>
        </div>
      </div>
    </section>
  );
}
