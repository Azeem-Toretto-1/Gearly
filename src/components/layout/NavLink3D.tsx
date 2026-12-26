"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export interface NavLink3DProps {
  label: string;
  href: string;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Navigation link with per-character 3D perspective letter-swap on hover/focus.
 * Uses pure CSS 3D transforms with zero layout shift and full screen-reader support.
 */
export function NavLink3D({
  label,
  href,
  isActive = false,
  onClick,
  className,
}: NavLink3DProps) {
  const characters = Array.from(label);

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={label}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative inline-flex flex-col items-center py-1.5 text-[12px] font-medium tracking-[0.14em] uppercase outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D] rounded-sm xl:text-[13px]",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex items-center [perspective:600px]"
      >
        {characters.map((char, index) => {
          const displayChar = char === " " ? "\u00A0" : char;
          return (
            <span
              key={`${label}-${index}`}
              style={{ transitionDelay: `${index * 18}ms` }}
              className={cn(
                "relative inline-block h-[1.25em] leading-[1.25em] [transform-style:preserve-3d] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
                "group-hover:[transform:rotateX(-90deg)] group-focus-visible:[transform:rotateX(-90deg)]",
                "motion-reduce:transition-none motion-reduce:group-hover:[transform:none] motion-reduce:group-focus-visible:[transform:none]"
              )}
            >
              {/* Front face (default state) */}
              <span
                className={cn(
                  "block [backface-visibility:hidden] [transform:translateZ(0.55em)] transition-colors duration-200",
                  isActive
                    ? "text-[#F5F5F5]"
                    : "text-[#9297A3] motion-reduce:group-hover:text-[#C6FF3D]"
                )}
              >
                {displayChar}
              </span>

              {/* Bottom face (rotates into view on hover/focus) */}
              <span className="absolute inset-0 block text-[#C6FF3D] [backface-visibility:hidden] [transform:rotateX(90deg)_translateZ(0.55em)]">
                {displayChar}
              </span>
            </span>
          );
        })}
      </span>

      {/* Subtle Electric Lime active indicator */}
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 h-[2px] rounded-full bg-[#C6FF3D] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isActive
            ? "w-full opacity-100"
            : "w-0 opacity-0 group-hover:w-3/5 group-hover:opacity-60"
        )}
      />
    </Link>
  );
}
