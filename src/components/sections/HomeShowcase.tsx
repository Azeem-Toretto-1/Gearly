"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PcStageState } from "@/components/three/HeroPcModel";
import { GearMarqueeSection } from "./GearMarqueeSection";
import { HeroSection } from "./HeroSection";
import { PcSection } from "./PcSection";
import { Ps5Section } from "./Ps5Section";

const SharedPcStage = dynamic(
  () =>
    import("@/components/three/SharedPcStage").then((mod) => mod.SharedPcStage),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SlotMetrics {
  cx: number;
  cy: number;
  hf: number;
}

function measureSlot(el: HTMLElement | null): SlotMetrics {
  if (!el || typeof window === "undefined") {
    return { cx: 0.72, cy: 0.5, hf: 0.55 };
  }
  const rect = el.getBoundingClientRect();
  const vw = window.innerWidth || 1;
  const vh = window.innerHeight || 1;
  return {
    cx: (rect.left + rect.width / 2) / vw,
    cy: (rect.top + rect.height / 2) / vh,
    hf: rect.height / vh,
  };
}

function lerpSlot(a: SlotMetrics, b: SlotMetrics, t: number): SlotMetrics {
  const k = Math.min(1, Math.max(0, t));
  return {
    cx: a.cx + (b.cx - a.cx) * k,
    cy: a.cy + (b.cy - a.cy) * k,
    hf: a.hf + (b.hf - a.hf) * k,
  };
}

/**
 * Coordinates the persistent single-Canvas 3D transitions across
 * Hero -> Gaming PCs -> PlayStation 5.
 */
export function HomeShowcase() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);

  const pcSectionRef = useRef<HTMLElement>(null);
  const pcCenterSlotRef = useRef<HTMLDivElement>(null);
  const pcLeftSlotRef = useRef<HTMLDivElement>(null);
  const pcContentRef = useRef<HTMLDivElement>(null);

  const ps5SectionRef = useRef<HTMLElement>(null);
  const ps5CenterSlotRef = useRef<HTMLDivElement>(null);
  const ps5RightSlotRef = useRef<HTMLDivElement>(null);
  const ps5ContentRef = useRef<HTMLDivElement>(null);

  const [isFloatingActive, setIsFloatingActive] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const progressRef = useRef({
    heroToPc: 0,
    pcSplit: 0,
    pcToPs5: 0,
    ps5Split: 0,
  });

  const stageRef = useRef<PcStageState>({
    screenX: 0.72,
    screenY: 0.52,
    heightFraction: 0.58,
    scrollYaw: 0,
    opacity: 1,
    visible: true,
  });

  const ps5StageRef = useRef<PcStageState>({
    screenX: 0.5,
    screenY: 0.5,
    heightFraction: 0.56,
    scrollYaw: 0,
    opacity: 0,
    visible: false,
  });

  const syncStageFromDom = useCallback(() => {
    const hero = measureSlot(heroSlotRef.current);
    const pcCenter = measureSlot(pcCenterSlotRef.current);
    const pcLeft = measureSlot(pcLeftSlotRef.current);
    const ps5Center = measureSlot(ps5CenterSlotRef.current);
    const ps5Right = measureSlot(ps5RightSlotRef.current);

    const { heroToPc, pcSplit, pcToPs5, ps5Split } = progressRef.current;

    // 1. Hero -> PC Center -> PC Left
    const pcIntro = lerpSlot(hero, pcCenter, heroToPc);
    const pcSettled = lerpSlot(pcIntro, pcLeft, pcSplit);

    // 2. Shared downward travel & transformation carrier: PC Left -> PS5 Center
    const handoffCarrier = lerpSlot(pcSettled, ps5Center, pcToPs5);
    const handoffTurn = Math.sin(pcToPs5 * Math.PI) * 0.9;

    // Progressive handoff: PC yields to PS5 while both share the exact same trajectory
    const pcOpacity = Math.min(
      1,
      Math.max(0, 1 - Math.max(0, pcToPs5 - 0.15) / 0.65)
    );
    const ps5Opacity = Math.min(
      1,
      Math.max(0, (pcToPs5 - 0.25) / 0.65)
    );

    stageRef.current.screenX = handoffCarrier.cx;
    stageRef.current.screenY = handoffCarrier.cy;
    stageRef.current.heightFraction = handoffCarrier.hf;
    stageRef.current.scrollYaw = heroToPc * 0.25 + pcSplit * 0.35 + handoffTurn;
    stageRef.current.opacity = pcOpacity;
    stageRef.current.visible =
      pcOpacity > 0.01 &&
      handoffCarrier.cy > -0.6 &&
      handoffCarrier.cy < 1.6;

    // 3. PS5 inherits handoff carrier at center, then glides to PS5 Right
    const finalPs5Slot = lerpSlot(handoffCarrier, ps5Right, ps5Split);

    ps5StageRef.current.screenX = finalPs5Slot.cx;
    ps5StageRef.current.screenY = finalPs5Slot.cy;
    ps5StageRef.current.heightFraction = finalPs5Slot.hf;
    ps5StageRef.current.scrollYaw =
      -0.65 * (1 - pcToPs5) + handoffTurn - ps5Split * 0.2;
    ps5StageRef.current.opacity = ps5Opacity;
    ps5StageRef.current.visible =
      ps5Opacity > 0.01 && finalPs5Slot.cy > -0.6 && finalPs5Slot.cy < 1.6;
  }, []);

  // Sync slot coordinates on mount, scroll, and resize for zero-gap tracking
  useEffect(() => {
    syncStageFromDom();
    window.addEventListener("scroll", syncStageFromDom, { passive: true });
    window.addEventListener("resize", syncStageFromDom, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncStageFromDom);
      window.removeEventListener("resize", syncStageFromDom);
    };
  }, [syncStageFromDom]);

  useGSAP(
    () => {
      const pcSection = pcSectionRef.current;
      const pcContent = pcContentRef.current;
      const ps5Section = ps5SectionRef.current;
      const ps5Content = ps5ContentRef.current;
      if (!pcSection || !pcContent || !ps5Section || !ps5Content) return;

      if (prefersReducedMotion) {
        gsap.set([pcContent, ps5Content], { opacity: 1, y: 0 });
        progressRef.current.heroToPc = 0;
        progressRef.current.pcSplit = 0;
        progressRef.current.pcToPs5 = 0;
        progressRef.current.ps5Split = 0;
        syncStageFromDom();

        ScrollTrigger.create({
          trigger: pcSection,
          start: "top 65%",
          end: "bottom bottom",
          onUpdate: (self) => {
            progressRef.current.heroToPc = self.progress > 0.05 ? 1 : 0;
            progressRef.current.pcSplit = self.progress > 0.2 ? 1 : 0;
            syncStageFromDom();
          },
          onLeaveBack: () => {
            progressRef.current.heroToPc = 0;
            progressRef.current.pcSplit = 0;
            syncStageFromDom();
          },
        });

        ScrollTrigger.create({
          trigger: ps5Section,
          start: "top 80%",
          end: "bottom bottom",
          onUpdate: (self) => {
            progressRef.current.pcToPs5 = self.progress > 0.05 ? 1 : 0;
            progressRef.current.ps5Split = self.progress > 0.2 ? 1 : 0;
            syncStageFromDom();
          },
          onLeaveBack: () => {
            progressRef.current.pcToPs5 = 0;
            progressRef.current.ps5Split = 0;
            syncStageFromDom();
          },
        });
        return;
      }

      // Phase 1: Smoothly carry PC from Hero right column into PC Section center
      gsap.to(progressRef.current, {
        heroToPc: 1,
        ease: "none",
        scrollTrigger: {
          trigger: pcSection,
          start: "top 95%",
          end: "top top",
          scrub: 0.45,
          onUpdate: syncStageFromDom,
        },
      });

      // Phase 2: Slide PC from center -> left while revealing PC Section content on right
      const pcSplitTl = gsap.timeline({
        scrollTrigger: {
          trigger: pcSection,
          start: "top top",
          end: "62% bottom",
          scrub: 0.55,
          onUpdate: syncStageFromDom,
        },
      });

      pcSplitTl
        .to(
          progressRef.current,
          {
            pcSplit: 1,
            ease: "power2.inOut",
            duration: 1,
          },
          0
        )
        .fromTo(
          pcContent,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.75 },
          0.25
        );

      // Phase 3: PC travels down with scroll and transforms into PS5 at PS5 Section center
      gsap.to(progressRef.current, {
        pcToPs5: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ps5Section,
          start: "top 95%",
          end: "top top",
          scrub: 0.45,
          onUpdate: syncStageFromDom,
        },
      });

      // Phase 4: PS5 glides from center -> right while revealing PS5 content on left
      const ps5SplitTl = gsap.timeline({
        scrollTrigger: {
          trigger: ps5Section,
          start: "top top",
          end: "62% bottom",
          scrub: 0.55,
          onUpdate: syncStageFromDom,
        },
      });

      ps5SplitTl
        .to(
          progressRef.current,
          {
            ps5Split: 1,
            ease: "power2.inOut",
            duration: 1,
          },
          0
        )
        .fromTo(
          ps5Content,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.75 },
          0.25
        );
    },
    { scope: rootRef, dependencies: [prefersReducedMotion, syncStageFromDom] }
  );

  return (
    <div ref={rootRef} className="relative w-full bg-[#08090D]">
      {/* Single persistent 3D Canvas across Hero -> PC -> PS5 */}
      <SharedPcStage
        isFloatingActive={isFloatingActive}
        stageRef={stageRef}
        ps5StageRef={ps5StageRef}
      />

      <HeroSection
        visualSlotRef={heroSlotRef}
        onRevealComplete={() => setIsFloatingActive(true)}
      />

      <GearMarqueeSection />

      <PcSection
        sectionRef={pcSectionRef}
        centerSlotRef={pcCenterSlotRef}
        targetSlotRef={pcLeftSlotRef}
        contentRef={pcContentRef}
      />

      <Ps5Section
        sectionRef={ps5SectionRef}
        centerSlotRef={ps5CenterSlotRef}
        targetSlotRef={ps5RightSlotRef}
        contentRef={ps5ContentRef}
      />
    </div>
  );
}
