"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import { useGLTF } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIntroSequence } from "@/components/animations/IntroSequenceProvider";
import { useSmoothScroll } from "@/components/animations/SmoothScrollProvider";
import {
  SHOWROOM_ASSETS,
  SHOWROOM_PLATFORMS,
  type ShowroomPlatformId,
} from "@/config/showroom";
import { useModelDrag } from "@/hooks/useModelDrag";
import type { ShowroomFeatureState } from "./ShowroomCameraRig";
import { ShowroomOverlay } from "./ShowroomOverlay";

const ShowroomCanvas = dynamic(
  () =>
    import("@/components/showroom/ShowroomCanvas").then(
      (mod) => mod.ShowroomCanvas
    ),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Matches ShowroomCameraRig ENTRANCE_END=0.16, STATIONS_END=0.91, STATION_SPAN=0.125
const STATION_WINDOWS: Array<{
  id: ShowroomPlatformId;
  start: number;
  end: number;
}> = [
  { id: "pc", start: 0.16, end: 0.285 },
  { id: "ps5", start: 0.285, end: 0.41 },
  { id: "keyboards", start: 0.41, end: 0.535 },
  { id: "mice", start: 0.535, end: 0.66 },
  { id: "xbox-ps", start: 0.66, end: 0.785 },
  { id: "xbox-controllers", start: 0.785, end: 0.91 },
];

/**
 * Continuous scroll-driven 3D luxury gaming showroom experience.
 * Sequence:
 * 1. Navbar loads first (isNavbarComplete)
 * 2. Centered Hero content reveals (markHeroRevealed)
 * 3. Showroom exterior fades in beneath the Hero (isHeroRevealed)
 * 4. Scroll approaches entrance -> opens glass doors -> orbits 6 product stages
 */
export function ShowroomExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cameraProgressRef = useRef(0);
  const doorOpenProgressRef = useRef(0);
  const featureStateRef = useRef<ShowroomFeatureState>({
    stationId: null,
    featureIndex: -1,
    lineProgress: 0,
  });

  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const {
    isNavbarComplete,
    isLightRaysReady,
    isHeroRevealed,
    markLightRaysReady,
    markHeroRevealed,
  } = useIntroSequence();

  const [isShowroomActive, setIsShowroomActive] = useState(true);
  const [showHeroIntro, setShowHeroIntro] = useState(true);
  const [showWelcomeIntro, setShowWelcomeIntro] = useState(false);
  const [showShowroomScene, setShowShowroomScene] = useState(false);
  const [backdropDimOpacity, setBackdropDimOpacity] = useState(0.95);
  const [activeStationId, setActiveStationId] =
    useState<ShowroomPlatformId | null>(null);
  const [mountedStations, setMountedStations] = useState<
    Record<ShowroomPlatformId, boolean>
  >({
    pc: true,
    ps5: false,
    keyboards: false,
    mice: false,
    "xbox-ps": false,
    "xbox-controllers": false,
  });

  const pcDrag = useModelDrag();
  const ps5Drag = useModelDrag();
  const kbDrag = useModelDrag();
  const mouseDrag = useModelDrag();
  const xboxDrag = useModelDrag();
  const ctrlDrag = useModelDrag();

  const dragRefs = useMemo(
    () => ({
      pc: pcDrag.dragRef,
      ps5: ps5Drag.dragRef,
      keyboards: kbDrag.dragRef,
      mice: mouseDrag.dragRef,
      "xbox-ps": xboxDrag.dragRef,
      "xbox-controllers": ctrlDrag.dragRef,
    }),
    [
      pcDrag.dragRef,
      ps5Drag.dragRef,
      kbDrag.dragRef,
      mouseDrag.dragRef,
      xboxDrag.dragRef,
      ctrlDrag.dragRef,
    ]
  );

  // Stage 3: Preload entrance door and Gaming PC only after Hero reveal completes
  useEffect(() => {
    if (!isNavbarComplete || !isHeroRevealed) return;
    useGLTF.preload(SHOWROOM_ASSETS.entranceDoor);
    useGLTF.preload(SHOWROOM_ASSETS.pc);
  }, [isNavbarComplete, isHeroRevealed]);

  const unlockStation = useCallback((id: ShowroomPlatformId) => {
    useGLTF.preload(SHOWROOM_ASSETS[id]);
    setMountedStations((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.25,
        onUpdate: (self) => {
          const p = self.progress;
          cameraProgressRef.current = p;

          // Automatically open double glass doors as camera approaches z=0
          // Entrance span is [0 .. 0.16]
          if (p < 0.03) {
            doorOpenProgressRef.current = 0;
          } else if (p < 0.09) {
            doorOpenProgressRef.current = (p - 0.03) / 0.06;
          } else if (p < 0.15) {
            doorOpenProgressRef.current = 1;
          } else if (p < 0.22) {
            doorOpenProgressRef.current = 1 - (p - 0.15) / 0.07;
          } else {
            doorOpenProgressRef.current = 0;
          }

          // Progressive preload & mount ahead of upcoming stations
          if (p > 0.04) unlockStation("ps5");
          if (p > 0.2) unlockStation("keyboards");
          if (p > 0.34) unlockStation("mice");
          if (p > 0.48) unlockStation("xbox-ps");
          if (p > 0.62) unlockStation("xbox-controllers");

          // Discrete HUD switches:
          // 1) Hero centered [0 .. 0.032]: NO showroom visible behind Hero
          // 2) "WELCOME TO GEARLY" [0.032 .. 0.095]: showroom emerges smoothly behind Welcome
          // 3) Full showroom & glass doors entrance [>= 0.095]
          const nextHero = p < 0.032;
          const nextWelcome = p >= 0.032 && p < 0.095;
          const nextSceneVisible = p >= 0.028;
          const nextDim =
            p < 0.032
              ? 0.95
              : p < 0.095
                ? Math.round((0.95 * (1 - (p - 0.032) / 0.063)) * 20) / 20
                : 0;
          setShowHeroIntro((prev) => (prev === nextHero ? prev : nextHero));
          setShowWelcomeIntro((prev) =>
            prev === nextWelcome ? prev : nextWelcome
          );
          setShowShowroomScene((prev) =>
            prev === nextSceneVisible ? prev : nextSceneVisible
          );
          setBackdropDimOpacity((prev) => (prev === nextDim ? prev : nextDim));

          let nextStation: ShowroomPlatformId | null = null;
          for (const win of STATION_WINDOWS) {
            if (p >= win.start && p <= win.end) {
              nextStation = win.id;
              break;
            }
          }
          setActiveStationId((prev) =>
            prev === nextStation ? prev : nextStation
          );
        },
        onLeave: () => setIsShowroomActive(false),
        onEnterBack: () => setIsShowroomActive(true),
      });
    },
    { scope: containerRef, dependencies: [unlockStation] }
  );

  // Drag-to-inspect interaction on the active product platform.
  // Desktop mouse rotates immediately on left-drag (yaw + pitch).
  // Touch disambiguates vertical page scrolling vs intentional horizontal drag
  // so scrolling never rotates a product model.
  useEffect(() => {
    if (!activeStationId) return;

    const TOUCH_LOCK_THRESHOLD = 10;
    const HORIZONTAL_BIAS = 1.35;

    let mode: "idle" | "pending" | "drag" | "scroll" = "idle";
    let pointerId: number | null = null;
    let pointerType: string = "mouse";
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;

    const resetGesture = () => {
      mode = "idle";
      pointerId = null;
      dragRefs[activeStationId].current.isDragging = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select, header, footer"))
        return;

      pointerId = e.pointerId;
      pointerType = e.pointerType;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (e.pointerType === "mouse") {
        mode = "drag";
        dragRefs[activeStationId].current.isDragging = true;
      } else {
        // Defer drag lock on touch/pen until gesture direction is clear
        mode = "pending";
        dragRefs[activeStationId].current.isDragging = false;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerId !== e.pointerId || mode === "idle" || mode === "scroll") {
        return;
      }

      if (mode === "pending") {
        const totalDx = Math.abs(e.clientX - startX);
        const totalDy = Math.abs(e.clientY - startY);
        if (Math.max(totalDx, totalDy) < TOUCH_LOCK_THRESHOLD) return;

        if (totalDx > totalDy * HORIZONTAL_BIAS) {
          mode = "drag";
          lastX = e.clientX;
          lastY = e.clientY;
          dragRefs[activeStationId].current.isDragging = true;
        } else {
          mode = "scroll";
          dragRefs[activeStationId].current.isDragging = false;
          return;
        }
      }

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const drag = dragRefs[activeStationId].current;
      drag.targetYaw += dx * 0.0085;
      if (pointerType === "mouse") {
        drag.targetPitch = Math.max(
          -0.55,
          Math.min(0.55, drag.targetPitch + dy * 0.006)
        );
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      // Only cancel native scroll once locked into an intentional horizontal drag
      if (mode === "drag" && pointerType !== "mouse" && e.cancelable) {
        e.preventDefault();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      resetGesture();
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      resetGesture();
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [activeStationId, dragRefs]);

  const activePlatform = useMemo(
    () =>
      activeStationId
        ? SHOWROOM_PLATFORMS.find((p) => p.id === activeStationId) ?? null
        : null,
    [activeStationId]
  );

  return (
    <div ref={containerRef} className="relative w-full bg-[#08090D]">
      {isNavbarComplete && isHeroRevealed && (
        <ShowroomCanvas
          active={isShowroomActive}
          revealed={isHeroRevealed && showShowroomScene}
          backdropDimOpacity={backdropDimOpacity}
          cameraProgressRef={cameraProgressRef}
          doorOpenProgressRef={doorOpenProgressRef}
          featureStateRef={featureStateRef}
          mountedStations={mountedStations}
          dragRefs={dragRefs}
          reducedMotion={Boolean(prefersReducedMotion)}
        />
      )}

      <ShowroomOverlay
        isNavbarComplete={isNavbarComplete}
        isLightRaysReady={isLightRaysReady}
        showHeroIntro={showHeroIntro}
        showWelcomeIntro={showWelcomeIntro}
        activePlatform={activePlatform}
        isVisible={isShowroomActive}
        onLightRaysReady={markLightRaysReady}
        onHeroRevealComplete={markHeroRevealed}
        onScrollExplore={() => scrollTo(window.innerHeight * 0.65)}
      />

      {/* Scroll-timeline anchor bands preserving Navbar active-link & smooth-scroll targets */}
      <div
        aria-hidden="true"
        className={activeStationId ? "cursor-grab active:cursor-grabbing" : ""}
      >
        <section id="home" className="h-[100vh] w-full" />
        <section id="pc" className="h-[150vh] w-full" />
        <section id="ps5" className="h-[150vh] w-full" />
        <section id="keyboard" className="h-[150vh] w-full" />
        <section id="mouse" className="h-[150vh] w-full" />
        <section id="xbox-ps" className="h-[150vh] w-full" />
        <section id="xbox-controller" className="h-[160vh] w-full" />
      </div>
    </div>
  );
}
