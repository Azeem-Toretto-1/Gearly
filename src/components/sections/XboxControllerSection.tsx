"use client";

import type { HTMLAttributes, RefObject } from "react";
import { ArrowUpRight } from "lucide-react";
import { StarBorderButton } from "@/components/ui/StarBorderButton";

export interface XboxControllerSectionProps {
  sectionRef: RefObject<HTMLElement | null>;
  centerSlotRef: RefObject<HTMLDivElement | null>;
  targetSlotRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  dragHandlers?: HTMLAttributes<HTMLDivElement>;
}

const CONTROLLER_CATEGORY_CONTENT = {
  eyebrow: "GEARLY COLLECTION",
  heading: "XBOX CONTROLLERS",
  description:
    "Sculpted ergonomic grip, responsive hybrid triggers, and low-latency wireless precision built for total control.",
  ctaLabel: "View More",
} as const;

/**
 * Sixth GEARLY product category section (XBOX CONTROLLERS).
 * Opposite layout from XboxPsSection: Controller arrives established at center,
 * then glides right while revealing the minimal left-side category content.
 */
export function XboxControllerSection({
  sectionRef,
  centerSlotRef,
  targetSlotRef,
  contentRef,
  dragHandlers,
}: XboxControllerSectionProps) {
  return (
    <section
      id="xbox-controller"
      ref={sectionRef}
      aria-label="GEARLY Xbox Controllers"
      className="relative min-h-[190vh] w-full bg-[#08090D] sm:min-h-[210vh]"
    >
      {/* Subtle radial studio backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 h-0 w-full overflow-visible"
      >
        <div className="h-[100svh] w-full bg-[radial-gradient(circle_at_70%_50%,rgba(198,255,61,0.05)_0%,transparent_58%)]" />
      </div>

      {/* Sticky 100svh Stage */}
      <div className="sticky top-0 flex h-[100svh] w-full items-center overflow-hidden pt-20 pb-8">
        {/* Centered Arrival Target Slot */}
        <div
          ref={centerSlotRef}
          aria-label="Drag to rotate 3D Xbox Controller"
          className="absolute top-1/2 left-1/2 z-20 h-[360px] w-[320px] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none select-none active:cursor-grabbing sm:h-[440px] sm:w-[440px] lg:h-[540px] lg:w-[540px]"
          {...dragHandlers}
        />

        {/* Split Layout Grid */}
        <div className="pointer-events-none relative z-30 mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Minimal Category Content (revealed on scroll) */}
            <div
              ref={contentRef}
              className="pointer-events-auto order-2 flex flex-col items-start gap-5 opacity-0 lg:order-1 lg:col-span-6 lg:gap-6"
            >
              <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#79DCE8]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#79DCE8]"
                />
                {CONTROLLER_CATEGORY_CONTENT.eyebrow}
              </span>

              <h2 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#F5F5F5]">
                {CONTROLLER_CATEGORY_CONTENT.heading}
              </h2>

              <p className="max-w-[44ch] text-[clamp(1rem,1.2vw,1.125rem)] leading-relaxed text-[#9297A3]">
                {CONTROLLER_CATEGORY_CONTENT.description}
              </p>

              <div className="pt-2">
                <StarBorderButton href="/products/xbox-controllers">
                  <span>{CONTROLLER_CATEGORY_CONTENT.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </StarBorderButton>
              </div>
            </div>

            {/* Right Column: Final Xbox Controller 3D Slot */}
            <div
              ref={targetSlotRef}
              aria-label="Drag to rotate 3D Xbox Controller"
              className="pointer-events-auto order-1 h-[290px] w-full cursor-grab touch-none select-none active:cursor-grabbing sm:h-[380px] lg:order-2 lg:col-span-6 lg:h-[520px]"
              {...dragHandlers}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
