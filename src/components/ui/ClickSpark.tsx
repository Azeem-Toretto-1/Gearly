"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

export interface ClickSparkProps {
  children: ReactNode;
  className?: string;
}

const SPARK_COUNT = 8;
const SPARK_COLORS = [
  "#FF4D5A",
  "#FF942E",
  "#FFD93D",
  "#38E07B",
  "#3B82F6",
  "#6366F1",
  "#A855F7",
  "#F5F5F5",
] as const;

/**
 * Spawns subtle, short-lived rainbow and white click sparks on interaction.
 */
export function ClickSpark({ children, className }: ClickSparkProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const spawnSparks = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = container.getBoundingClientRect();
    const originX = clientX - rect.left;
    const originY = clientY - rect.top;

    for (let i = 0; i < SPARK_COUNT; i++) {
      const spark = document.createElement("span");
      const angle = (Math.PI * 2 * i) / SPARK_COUNT + (Math.random() - 0.5) * 0.35;
      const distance = 18 + Math.random() * 16;

      spark.setAttribute("aria-hidden", "true");
      spark.style.position = "absolute";
      spark.style.left = `${originX}px`;
      spark.style.top = `${originY}px`;
      spark.style.width = "4px";
      spark.style.height = "4px";
      spark.style.borderRadius = "9999px";
      spark.style.pointerEvents = "none";
      spark.style.zIndex = "30";
      spark.style.backgroundColor = SPARK_COLORS[i % SPARK_COLORS.length];
      spark.style.transform = "translate(-50%, -50%) scale(1)";

      container.appendChild(spark);

      gsap.to(spark, {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        scale: 0,
        opacity: 0,
        duration: 0.42,
        ease: "power2.out",
        onComplete: () => {
          spark.remove();
        },
      });
    }
  };

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    // Support both pointer clicks and keyboard-triggered clicks (detail === 0)
    if (e.detail === 0 && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      spawnSparks(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return;
    }
    spawnSparks(e.clientX, e.clientY);
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className={cn("relative inline-flex", className)}
    >
      {children}
    </div>
  );
}
