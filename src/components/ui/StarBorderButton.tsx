"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ClickSpark } from "./ClickSpark";
import { MagneticButton } from "./MagneticButton";

export interface StarBorderButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/**
 * Primary CTA with a continuous traveling rainbow star-border,
 * magnetic cursor pull, and click spark feedback.
 */
export function StarBorderButton({
  children,
  className,
  type = "button",
  ...props
}: StarBorderButtonProps) {
  return (
    <MagneticButton className="w-full sm:w-auto">
      <ClickSpark className="w-full sm:w-auto">
        <button
          type={type}
          className={cn(
            "group relative inline-flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-full p-[1.5px] transition-transform duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D] sm:w-auto",
            className
          )}
          {...props}
        >
          {/* Traveling rainbow star-border light */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[260%] w-[260%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_180deg,#ff4d5a_210deg,#ff942e_235deg,#ffd93d_260deg,#38e07b_285deg,#3b82f6_310deg,#6366f1_330deg,#a855f7_350deg,transparent_360deg)] animate-[gearly-star-orbit_5.2s_linear_infinite] motion-reduce:animate-none"
          />

          {/* Subtle static fallback border */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-white/20"
          />

          {/* Clean button interior */}
          <span className="relative z-10 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#0E1016] px-7 text-sm font-semibold tracking-[0.02em] text-[#F5F5F5] transition-colors duration-300 group-hover:bg-[#141722] group-hover:text-white">
            {children}
          </span>
        </button>
      </ClickSpark>
    </MagneticButton>
  );
}
