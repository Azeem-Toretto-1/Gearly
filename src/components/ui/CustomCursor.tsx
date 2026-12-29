"use client";

import { useEffect, useRef } from "react";

type CursorMode = "default" | "interactive" | "drag" | "native";

const INTERACTIVE_SELECTOR =
  'a, button:not(:disabled), [role="button"]:not([aria-disabled="true"]), summary, label[for], [data-cursor="interactive"]';
const DRAG_SELECTOR = '[data-cursor="drag"], .cursor-grab, .cursor-grabbing';
const NATIVE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], button:disabled, [aria-disabled="true"]';

/**
 * Global GPU-accelerated custom cursor for desktop fine-pointer devices.
 * Uses direct DOM transforms and an on-demand requestAnimationFrame loop
 * with zero React re-renders during pointer movement.
 */
export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const finePointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointerMq.matches) return;

    const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    root.classList.add("gearly-custom-cursor");

    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    let rafId: number | null = null;
    let isVisible = false;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let lastTarget: EventTarget | null = null;
    let currentMode: CursorMode = "default";

    const setVisibility = (visible: boolean) => {
      if (isVisible === visible) return;
      isVisible = visible;
      cursorEl.dataset.visible = visible ? "true" : "false";
    };

    const setMode = (mode: CursorMode) => {
      if (currentMode === mode) return;
      currentMode = mode;
      cursorEl.dataset.mode = mode;
    };

    const resolveMode = (target: EventTarget | null): CursorMode => {
      if (!(target instanceof Element)) return "default";
      if (target.closest(NATIVE_SELECTOR)) return "native";
      if (target.closest(INTERACTIVE_SELECTOR)) return "interactive";
      if (target.closest(DRAG_SELECTOR)) return "drag";
      return "default";
    };

    const renderFrame = () => {
      rafId = null;
      const ease = reducedMotionMq.matches ? 1 : 0.24;
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
        currentX = targetX;
        currentY = targetY;
      } else {
        currentX += dx * ease;
        currentY += dy * ease;
        rafId = window.requestAnimationFrame(renderFrame);
      }

      cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    };

    const scheduleFrame = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") {
        setVisibility(false);
        return;
      }

      targetX = e.clientX;
      targetY = e.clientY;

      if (!isVisible) {
        currentX = targetX;
        currentY = targetY;
        cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        setVisibility(true);
      }

      if (e.target !== lastTarget) {
        lastTarget = e.target;
        setMode(resolveMode(e.target));
      }

      scheduleFrame();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      cursorEl.dataset.pressed = "true";
    };

    const onPointerUp = () => {
      cursorEl.dataset.pressed = "false";
    };

    const onMouseOut = (e: MouseEvent) => {
      if (e.relatedTarget === null) {
        setVisibility(false);
        lastTarget = null;
      }
    };

    const onWindowBlur = () => {
      setVisibility(false);
      cursorEl.dataset.pressed = "false";
      lastTarget = null;
    };

    const onPointerCapabilityChange = (e: MediaQueryListEvent) => {
      if (!e.matches) {
        root.classList.remove("gearly-custom-cursor");
        setVisibility(false);
      } else {
        root.classList.add("gearly-custom-cursor");
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.addEventListener("mouseout", onMouseOut, { passive: true });
    window.addEventListener("blur", onWindowBlur);
    finePointerMq.addEventListener("change", onPointerCapabilityChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      root.classList.remove("gearly-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("blur", onWindowBlur);
      finePointerMq.removeEventListener("change", onPointerCapabilityChange);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-visible="false"
      data-mode="default"
      data-pressed="false"
      className="gearly-cursor pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
    >
      <div className="gearly-cursor-ring flex items-center justify-center rounded-full">
        <span className="gearly-cursor-label font-mono text-[9px] font-semibold tracking-[0.18em] text-[#F5F5F5] uppercase select-none">
          DRAG
        </span>
      </div>
    </div>
  );
}
