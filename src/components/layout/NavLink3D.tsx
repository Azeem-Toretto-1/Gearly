"use client";

import Link from "next/link";
import { LetterSwap3D } from "@/components/ui/LetterSwap3D";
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
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={label}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative inline-flex cursor-pointer flex-col items-center py-1.5 text-[12px] font-medium tracking-[0.14em] uppercase outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D] rounded-sm xl:text-[13px]",
        className
      )}
    >
      <LetterSwap3D
        label={label}
        defaultColorClass={
          isActive
            ? "text-[#F5F5F5]"
            : "text-[#9297A3] motion-reduce:group-hover:text-[#F5F5F5]"
        }
      />

      {/* Subtle animated rainbow active indicator */}
      <span
        aria-hidden="true"
        className={cn(
          "gearly-rainbow-bg mt-0.5 h-[2px] rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isActive
            ? "w-full opacity-100"
            : "w-0 opacity-0 group-hover:w-3/5 group-hover:opacity-75"
        )}
      />
    </Link>
  );
}
