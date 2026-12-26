"use client";

import { cn } from "@/lib/utils";

export interface LetterSwap3DProps {
  label: string;
  defaultColorClass?: string;
  hoverColorClass?: string;
  className?: string;
}

/**
 * Per-character 3D perspective letter-swap typography on parent group hover/focus.
 * Shared across Navbar and Footer links for consistent motion.
 */
export function LetterSwap3D({
  label,
  defaultColorClass = "text-[#9297A3] motion-reduce:group-hover:text-[#C6FF3D]",
  hoverColorClass = "text-[#C6FF3D]",
  className,
}: LetterSwap3DProps) {
  const characters = Array.from(label);

  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex items-center [perspective:600px]", className)}
    >
      {characters.map((char, index) => {
        const displayChar = char === " " ? "\u00A0" : char;
        return (
          <span
            key={`${label}-${index}`}
            style={{ transitionDelay: `${index * 18}ms` }}
            className={cn(
              "relative inline-block h-[1.25em] leading-[1.25em] will-change-transform [transform-style:preserve-3d] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
              "group-hover:[transform:rotateX(-90deg)] group-focus-visible:[transform:rotateX(-90deg)]",
              "motion-reduce:transition-none motion-reduce:group-hover:[transform:none] motion-reduce:group-focus-visible:[transform:none]"
            )}
          >
            {/* Front face (default state) */}
            <span
              className={cn(
                "block [backface-visibility:hidden] [transform:translateZ(0.55em)] transition-colors duration-200",
                defaultColorClass
              )}
            >
              {displayChar}
            </span>

            {/* Bottom face (rotates into view on hover/focus) */}
            <span
              className={cn(
                "absolute inset-0 block [backface-visibility:hidden] [transform:rotateX(90deg)_translateZ(0.55em)]",
                hoverColorClass
              )}
            >
              {displayChar}
            </span>
          </span>
        );
      })}
    </span>
  );
}
