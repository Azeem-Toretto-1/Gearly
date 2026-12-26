"use client";

import {
  useRef,
  type ButtonHTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { ClickSpark } from "./ClickSpark";
import { MagneticButton } from "./MagneticButton";

export interface SpecularButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/**
 * Secondary CTA with a dark hardware surface, pointer-responsive specular
 * highlight, magnetic cursor pull, and click spark feedback.
 */
export function SpecularButton({
  children,
  className,
  type = "button",
  ...props
}: SpecularButtonProps) {
  const sheenRef = useRef<HTMLSpanElement>(null);

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const sheen = sheenRef.current;
    if (!sheen || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    sheen.style.background = `radial-gradient(circle 90px at ${x}% ${y}%, rgba(245,245,245,0.16), transparent 70%)`;
  };

  return (
    <MagneticButton className="w-full sm:w-auto">
      <ClickSpark className="w-full sm:w-auto">
        <button
          type={type}
          onPointerMove={handlePointerMove}
          className={cn(
            "group relative inline-flex h-[51px] w-full cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full border border-white/[0.14] bg-[#111319] px-7 text-sm font-semibold tracking-[0.02em] text-[#F5F5F5] transition-[border-color,background-color,transform] duration-300 hover:border-white/[0.28] hover:bg-[#171A23] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D] sm:w-auto",
            className
          )}
          {...props}
        >
          {/* Specular pointer highlight */}
          <span
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
          />

          {/* Subtle top edge specular catchlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
          />

          <span className="relative z-10 inline-flex items-center gap-2">
            {children}
          </span>
        </button>
      </ClickSpark>
    </MagneticButton>
  );
}
