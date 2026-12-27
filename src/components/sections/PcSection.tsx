"use client";

import type { HTMLAttributes, RefObject } from "react";
import { ArrowUpRight } from "lucide-react";
import { StarBorderButton } from "@/components/ui/StarBorderButton";

export interface CategoryContentProps {
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel: string;
  ctaHref?: string;
}

export interface PcSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  centerSlotRef: RefObject<HTMLDivElement | null>;
  targetSlotRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  dragHandlers?: HTMLAttributes<HTMLDivElement>;
}

const PC_CATEGORY_CONTENT: CategoryContentProps = {
  eyebrow: "GEARLY COLLECTION",
  heading: "GAMING PCs",
  description:
    "Custom-built rigs engineered for high frame rates, quiet thermals, and effortless multitasking across every title.",
  ctaLabel: "View More",
  ctaHref: "#pc",
};

/**
 * First GEARLY product category section (GAMING PCs).
 * Uses a sticky viewport runway so the shared 3D Gaming PC arrives centered,
 * then glides left while revealing the minimal right-side category content.
 */
export function PcSection({
  sectionRef,
  centerSlotRef,
  targetSlotRef,
  contentRef,
  dragHandlers,
}: PcSectionProps) {
  return (
    <section
      id="pc"
      ref={sectionRef}
      aria-label="GEARLY Gaming PCs"
      className="relative min-h-[190vh] w-full bg-[#08090D] sm:min-h-[210vh]"
    >
      {/* Subtle radial studio backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 h-0 w-full overflow-visible"
      >
        <div className="h-[100svh] w-full bg-[radial-gradient(circle_at_50%_50%,rgba(198,255,61,0.05)_0%,transparent_58%)]" />
      </div>

      {/* Sticky 100svh Stage */}
      <div className="sticky top-0 flex h-[100svh] w-full items-center overflow-hidden pt-20 pb-8">
        {/* Centered Intro Target Slot (visually dominant PC moment) */}
        <div
          ref={centerSlotRef}
          aria-label="Drag to rotate 3D Gaming PC"
          className="absolute top-1/2 left-1/2 z-20 h-[380px] w-[320px] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none select-none active:cursor-grabbing sm:h-[460px] sm:w-[440px] lg:h-[580px] lg:w-[540px]"
          {...dragHandlers}
        />

        {/* Split Layout Grid */}
        <div className="pointer-events-none relative z-30 mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Final PC 3D Slot */}
            <div
              ref={targetSlotRef}
              aria-label="Drag to rotate 3D Gaming PC"
              className="pointer-events-auto h-[290px] w-full cursor-grab touch-none select-none active:cursor-grabbing sm:h-[380px] lg:col-span-6 lg:h-[540px]"
              {...dragHandlers}
            />

            {/* Right Column: Minimal Category Content (revealed on scroll) */}
            <div
              ref={contentRef}
              className="pointer-events-auto flex flex-col items-start gap-5 opacity-0 lg:col-span-6 lg:gap-6"
            >
              <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#79DCE8]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#79DCE8]"
                />
                {PC_CATEGORY_CONTENT.eyebrow}
              </span>

              <h2 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#F5F5F5]">
                {PC_CATEGORY_CONTENT.heading}
              </h2>

              <p className="max-w-[44ch] text-[clamp(1rem,1.2vw,1.125rem)] leading-relaxed text-[#9297A3]">
                {PC_CATEGORY_CONTENT.description}
              </p>

              <div className="pt-2">
                <StarBorderButton href="/products/pc">
                  <span>{PC_CATEGORY_CONTENT.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </StarBorderButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
