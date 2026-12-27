"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ClickSpark } from "./ClickSpark";
import { MagneticButton } from "./MagneticButton";

export interface StarBorderButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  href?: string;
}

const SHARED_BUTTON_CLASS =
  "group relative inline-flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-full p-[1.5px] transition-transform duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D] sm:w-auto";

/**
 * Primary CTA with a continuous traveling Electric Lime star-border,
 * magnetic cursor pull, and click spark feedback.
 */
export function StarBorderButton({
  children,
  className,
  type = "button",
  href,
  ...props
}: StarBorderButtonProps) {
  const innerContent = (
    <>
      {/* Traveling star-border light */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[260%] w-[260%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_255deg,rgba(198,255,61,0.95)_305deg,rgba(245,245,245,0.85)_325deg,transparent_360deg)] animate-[gearly-star-orbit_4.2s_linear_infinite] motion-reduce:animate-none"
      />

      {/* Subtle static fallback border */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full border border-[#C6FF3D]/25"
      />

      {/* Clean button interior */}
      <span className="relative z-10 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#0E1016] px-7 text-sm font-semibold tracking-[0.02em] text-[#F5F5F5] transition-colors duration-300 group-hover:bg-[#131620] group-hover:text-[#C6FF3D]">
        {children}
      </span>
    </>
  );

  return (
    <MagneticButton className="w-full sm:w-auto">
      <ClickSpark className="w-full sm:w-auto">
        {href ? (
          <Link href={href} className={cn(SHARED_BUTTON_CLASS, className)}>
            {innerContent}
          </Link>
        ) : (
          <button
            type={type}
            className={cn(SHARED_BUTTON_CLASS, className)}
            {...props}
          >
            {innerContent}
          </button>
        )}
      </ClickSpark>
    </MagneticButton>
  );
}
