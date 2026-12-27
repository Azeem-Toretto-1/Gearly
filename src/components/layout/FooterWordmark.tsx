"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

/**
 * Full-width oversized GEARLY typography section directly above the footer.
 * Default state: transparent interior with subtle dark grey outline.
 * Pointer / focus / tap state: reveals an Electric Lime gradient fill ONLY
 * within a soft radial region around the cursor, with smooth trailing motion.
 */
export function FooterWordmark() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLSpanElement>(null);
  const coordsRef = useRef({ x: 50, y: 50 });

  const [isActive, setIsActive] = useState(false);

  // Clean up any active GSAP tweens on unmount
  useEffect(() => {
    const overlay = overlayRef.current;
    return () => {
      if (overlay) gsap.killTweensOf(overlay);
    };
  }, []);

  const updateSpot = (clientX: number, clientY: number, immediate = false) => {
    const btn = buttonRef.current;
    const overlay = overlayRef.current;
    if (!btn || !overlay) return;

    const rect = btn.getBoundingClientRect();
    const xPct = Math.max(
      0,
      Math.min(100, ((clientX - rect.left) / Math.max(1, rect.width)) * 100)
    );
    const yPct = Math.max(
      0,
      Math.min(100, ((clientY - rect.top) / Math.max(1, rect.height)) * 100)
    );

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (immediate || reduced) {
      coordsRef.current.x = xPct;
      coordsRef.current.y = yPct;
      overlay.style.setProperty("--rx", `${xPct.toFixed(2)}%`);
      overlay.style.setProperty("--ry", `${yPct.toFixed(2)}%`);
      return;
    }

    gsap.to(coordsRef.current, {
      x: xPct,
      y: yPct,
      duration: 0.28,
      ease: "power3.out",
      overwrite: "auto",
      onUpdate: () => {
        overlay.style.setProperty("--rx", `${coordsRef.current.x.toFixed(2)}%`);
        overlay.style.setProperty("--ry", `${coordsRef.current.y.toFixed(2)}%`);
      },
    });
  };

  const handlePointerEnter = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "touch") return;
    updateSpot(e.clientX, e.clientY, true);
    setIsActive(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "touch") return;
    if (!isActive) setIsActive(true);
    updateSpot(e.clientX, e.clientY);
  };

  const handlePointerLeave = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "touch") return;
    setIsActive(false);
  };

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "touch") return;
    updateSpot(e.clientX, e.clientY, true);
    setIsActive((prev) => !prev);
  };

  return (
    <section
      aria-label="GEARLY Brand Wordmark"
      className="relative z-30 w-full overflow-hidden bg-[#08090D] pt-20 pb-10 sm:pt-28 sm:pb-14 lg:pt-36 lg:pb-16"
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-center px-3 sm:px-6 lg:px-10">
        <button
          ref={buttonRef}
          type="button"
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onFocus={() => {
            if (overlayRef.current) {
              overlayRef.current.style.setProperty("--rx", "50%");
              overlayRef.current.style.setProperty("--ry", "50%");
            }
            setIsActive(true);
          }}
          onBlur={() => setIsActive(false)}
          aria-pressed={isActive}
          aria-label="GEARLY"
          className="group relative inline-flex cursor-pointer items-center justify-center rounded-lg bg-transparent p-0 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] focus-visible:ring-offset-8 focus-visible:ring-offset-[#08090D]"
        >
          {/* Base Layer: Transparent interior with subtle dark grey outline */}
          <span
            aria-hidden="true"
            className="font-display text-[clamp(4.5rem,21vw,21rem)] font-bold leading-[0.86] tracking-[-0.035em] text-transparent [-webkit-text-stroke:1.25px_rgba(255,255,255,0.16)] sm:[-webkit-text-stroke:1.75px_rgba(255,255,255,0.16)]"
          >
            GEARLY
          </span>

          {/* Overlay Layer: Localized radial Electric Lime gradient around cursor */}
          <span
            ref={overlayRef}
            aria-hidden="true"
            style={
              {
                "--rx": "50%",
                "--ry": "50%",
                WebkitMaskImage:
                  "radial-gradient(circle clamp(72px, 13vw, 175px) at var(--rx) var(--ry), rgba(0,0,0,1) 0%, rgba(0,0,0,0.72) 38%, rgba(0,0,0,0) 76%)",
                maskImage:
                  "radial-gradient(circle clamp(72px, 13vw, 175px) at var(--rx) var(--ry), rgba(0,0,0,1) 0%, rgba(0,0,0,0.72) 38%, rgba(0,0,0,0) 76%)",
              } as React.CSSProperties
            }
            className={cn(
              "pointer-events-none absolute inset-0 font-display text-[clamp(4.5rem,21vw,21rem)] font-bold leading-[0.86] tracking-[-0.035em] bg-[linear-gradient(135deg,#e2ff8a_0%,#c6ff3d_45%,#8ecc14_100%)] bg-clip-text text-transparent [-webkit-text-stroke:1.25px_rgba(8,9,13,0.75)] sm:[-webkit-text-stroke:1.75px_rgba(8,9,13,0.75)] drop-shadow-[0_0_22px_rgba(198,255,61,0.2)] transition-opacity duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              isActive ? "opacity-100" : "opacity-0"
            )}
          >
            GEARLY
          </span>
        </button>
      </div>
    </section>
  );
}
