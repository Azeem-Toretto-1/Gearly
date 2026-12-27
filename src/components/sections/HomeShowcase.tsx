"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import { useGLTF } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PcStageState } from "@/components/three/HeroPcModel";
import { useIntroSequence } from "@/components/animations/IntroSequenceProvider";
import { KEYBOARD_MODEL_PATH } from "@/components/three/KeyboardShowcaseModel";
import { MOUSE_MODEL_PATH } from "@/components/three/MouseShowcaseModel";
import { PS5_MODEL_PATH } from "@/components/three/Ps5ShowcaseModel";
import { XBOX_CONTROLLER_MODEL_PATH } from "@/components/three/XboxControllerShowcaseModel";
import { XBOX_MODEL_PATH } from "@/components/three/XboxShowcaseModel";
import { HERO_PC_MODEL } from "@/config/hero";
import { useModelDrag } from "@/hooks/useModelDrag";
import { GearMarqueeSection } from "./GearMarqueeSection";
import { HeroSection } from "./HeroSection";
import { KeyboardSection } from "./KeyboardSection";
import { MouseSection } from "./MouseSection";
import { PcSection } from "./PcSection";
import { Ps5Section } from "./Ps5Section";
import { XboxControllerSection } from "./XboxControllerSection";
import { XboxPsSection } from "./XboxPsSection";

const SharedPcStage = dynamic(
  () =>
    import("@/components/three/SharedPcStage").then((mod) => mod.SharedPcStage),
  { ssr: false }
);

const Antigravity = dynamic(
  () => import("@/components/ui/Antigravity").then((mod) => mod.Antigravity),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SlotMetrics {
  cx: number;
  cy: number;
  hf: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

interface CachedHeroGeometry {
  cx: number;
  docCenterY: number;
  hf: number;
}

interface CachedStickySlot {
  cx: number;
  offsetInSticky: number;
  hf: number;
  sectionDocTop: number;
  sectionMaxScroll: number;
}

function cacheHeroGeometry(el: HTMLElement | null): CachedHeroGeometry {
  if (!el || typeof window === "undefined") {
    return { cx: 0.72, docCenterY: 400, hf: 0.58 };
  }
  const rect = el.getBoundingClientRect();
  const vw = window.innerWidth || 1;
  const vh = window.innerHeight || 1;
  return {
    cx: (rect.left + rect.width / 2) / vw,
    docCenterY: rect.top + window.scrollY + rect.height / 2,
    hf: rect.height / vh,
  };
}

function cacheStickySlot(
  slotEl: HTMLElement | null,
  sectionEl: HTMLElement | null
): CachedStickySlot {
  if (!slotEl || !sectionEl || typeof window === "undefined") {
    return {
      cx: 0.5,
      offsetInSticky: 400,
      hf: 0.54,
      sectionDocTop: 0,
      sectionMaxScroll: 1000,
    };
  }
  const vw = window.innerWidth || 1;
  const vh = window.innerHeight || 1;
  const slotRect = slotEl.getBoundingClientRect();
  const secRect = sectionEl.getBoundingClientRect();
  const stickyEl = slotEl.closest(".sticky") as HTMLElement | null;
  const stickyTop = stickyEl ? stickyEl.getBoundingClientRect().top : secRect.top;

  return {
    cx: (slotRect.left + slotRect.width / 2) / vw,
    offsetInSticky: slotRect.top - stickyTop + slotRect.height / 2,
    hf: slotRect.height / vh,
    sectionDocTop: secRect.top + window.scrollY,
    sectionMaxScroll: Math.max(0, secRect.height - vh),
  };
}

function evalHeroSlot(c: CachedHeroGeometry, scrollY: number, vh: number): SlotMetrics {
  return {
    cx: c.cx,
    cy: (c.docCenterY - scrollY) / vh,
    hf: c.hf,
  };
}

function evalStickySlot(c: CachedStickySlot, scrollY: number, vh: number): SlotMetrics {
  const stickyTop = clamp(c.sectionDocTop - scrollY, 0, c.sectionMaxScroll);
  return {
    cx: c.cx,
    cy: (stickyTop + c.offsetInSticky) / vh,
    hf: c.hf,
  };
}

function lerpSlot(a: SlotMetrics, b: SlotMetrics, t: number): SlotMetrics {
  const k = clamp(t, 0, 1);
  return {
    cx: a.cx + (b.cx - a.cx) * k,
    cy: a.cy + (b.cy - a.cy) * k,
    hf: a.hf + (b.hf - a.hf) * k,
  };
}

/** Outgoing model fades out smoothly between 25% and 72% of handoff */
function handoffExit(t: number): number {
  return clamp(1 - (t - 0.25) / 0.47, 0, 1);
}

/** Incoming model fades in smoothly between 28% and 75% of handoff */
function handoffEnter(t: number): number {
  return clamp((t - 0.28) / 0.47, 0, 1);
}

/**
 * Coordinates the persistent single-Canvas 3D transitions across
 * Hero -> Gaming PCs -> PlayStation 5 -> Gaming Keyboards -> Gaming Mice.
 */
export function HomeShowcase() {
  const rootRef = useRef<HTMLDivElement>(null);
  const showcaseBgRef = useRef<HTMLDivElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);

  const pcSectionRef = useRef<HTMLElement>(null);
  const pcCenterSlotRef = useRef<HTMLDivElement>(null);
  const pcLeftSlotRef = useRef<HTMLDivElement>(null);
  const pcContentRef = useRef<HTMLDivElement>(null);

  const ps5SectionRef = useRef<HTMLElement>(null);
  const ps5CenterSlotRef = useRef<HTMLDivElement>(null);
  const ps5RightSlotRef = useRef<HTMLDivElement>(null);
  const ps5ContentRef = useRef<HTMLDivElement>(null);

  const keyboardSectionRef = useRef<HTMLElement>(null);
  const keyboardCenterSlotRef = useRef<HTMLDivElement>(null);
  const keyboardLeftSlotRef = useRef<HTMLDivElement>(null);
  const keyboardContentRef = useRef<HTMLDivElement>(null);

  const mouseSectionRef = useRef<HTMLElement>(null);
  const mouseCenterSlotRef = useRef<HTMLDivElement>(null);
  const mouseRightSlotRef = useRef<HTMLDivElement>(null);
  const mouseContentRef = useRef<HTMLDivElement>(null);

  const xboxSectionRef = useRef<HTMLElement>(null);
  const xboxCenterSlotRef = useRef<HTMLDivElement>(null);
  const xboxLeftSlotRef = useRef<HTMLDivElement>(null);
  const xboxContentRef = useRef<HTMLDivElement>(null);

  const controllerSectionRef = useRef<HTMLElement>(null);
  const controllerCenterSlotRef = useRef<HTMLDivElement>(null);
  const controllerRightSlotRef = useRef<HTMLDivElement>(null);
  const controllerContentRef = useRef<HTMLDivElement>(null);

  const [isFloatingActive, setIsFloatingActive] = useState(false);
  const [isStageActive, setIsStageActive] = useState(true);
  const [mountedModels, setMountedModels] = useState({
    ps5: false,
    keyboard: false,
    mouse: false,
    xbox: false,
    controller: false,
  });
  const prefersReducedMotion = useReducedMotion();
  const { isNavbarComplete, isLightRaysReady } = useIntroSequence();

  // Stage 3: Begin loading Hero Gaming PC only after Navbar & LightRays are ready
  useEffect(() => {
    if (!isNavbarComplete || !isLightRaysReady) return;
    useGLTF.preload(HERO_PC_MODEL.path);
  }, [isNavbarComplete, isLightRaysReady]);

  const modelPaths = {
    ps5: PS5_MODEL_PATH,
    keyboard: KEYBOARD_MODEL_PATH,
    mouse: MOUSE_MODEL_PATH,
    xbox: XBOX_MODEL_PATH,
    controller: XBOX_CONTROLLER_MODEL_PATH,
  } as const;

  const preloadModel = useCallback(
    (key: keyof typeof modelPaths) => {
      useGLTF.preload(modelPaths[key]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const unlockModel = useCallback(
    (key: keyof typeof modelPaths) => {
      useGLTF.preload(modelPaths[key]);
      setMountedModels((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Once Hero reveals, preload PS5 ahead of the first transition
  useEffect(() => {
    if (!isFloatingActive) return;
    preloadModel("ps5");
  }, [isFloatingActive, preloadModel]);

  const pcDrag = useModelDrag();
  const ps5Drag = useModelDrag();
  const keyboardDrag = useModelDrag();
  const mouseDrag = useModelDrag();
  const xboxDrag = useModelDrag();
  const controllerDrag = useModelDrag();

  const progressRef = useRef({
    heroToPc: 0,
    pcSplit: 0,
    pcToPs5: 0,
    ps5Split: 0,
    ps5ToKeyboard: 0,
    keyboardSplit: 0,
    keyboardToMouse: 0,
    mouseSplit: 0,
    mouseToXbox: 0,
    xboxSplit: 0,
    xboxToController: 0,
    controllerSplit: 0,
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

  const keyboardStageRef = useRef<PcStageState>({
    screenX: 0.5,
    screenY: 0.5,
    heightFraction: 0.54,
    scrollYaw: 0,
    opacity: 0,
    visible: false,
  });

  const mouseStageRef = useRef<PcStageState>({
    screenX: 0.5,
    screenY: 0.5,
    heightFraction: 0.52,
    scrollYaw: 0,
    opacity: 0,
    visible: false,
  });

  const xboxStageRef = useRef<PcStageState>({
    screenX: 0.5,
    screenY: 0.5,
    heightFraction: 0.54,
    scrollYaw: 0,
    opacity: 0,
    visible: false,
  });

  const controllerStageRef = useRef<PcStageState>({
    screenX: 0.5,
    screenY: 0.5,
    heightFraction: 0.52,
    scrollYaw: 0,
    opacity: 0,
    visible: false,
  });

  const cachedSlotsRef = useRef<{
    vh: number;
    hero: CachedHeroGeometry;
    pcCenter: CachedStickySlot;
    pcLeft: CachedStickySlot;
    ps5Center: CachedStickySlot;
    ps5Right: CachedStickySlot;
    kbCenter: CachedStickySlot;
    kbLeft: CachedStickySlot;
    mouseCenter: CachedStickySlot;
    mouseRight: CachedStickySlot;
    xboxCenter: CachedStickySlot;
    xboxLeft: CachedStickySlot;
    ctrlCenter: CachedStickySlot;
    ctrlRight: CachedStickySlot;
  } | null>(null);

  const measureAllSlots = useCallback(() => {
    cachedSlotsRef.current = {
      vh: window.innerHeight || 1,
      hero: cacheHeroGeometry(heroSlotRef.current),
      pcCenter: cacheStickySlot(pcCenterSlotRef.current, pcSectionRef.current),
      pcLeft: cacheStickySlot(pcLeftSlotRef.current, pcSectionRef.current),
      ps5Center: cacheStickySlot(ps5CenterSlotRef.current, ps5SectionRef.current),
      ps5Right: cacheStickySlot(ps5RightSlotRef.current, ps5SectionRef.current),
      kbCenter: cacheStickySlot(keyboardCenterSlotRef.current, keyboardSectionRef.current),
      kbLeft: cacheStickySlot(keyboardLeftSlotRef.current, keyboardSectionRef.current),
      mouseCenter: cacheStickySlot(mouseCenterSlotRef.current, mouseSectionRef.current),
      mouseRight: cacheStickySlot(mouseRightSlotRef.current, mouseSectionRef.current),
      xboxCenter: cacheStickySlot(xboxCenterSlotRef.current, xboxSectionRef.current),
      xboxLeft: cacheStickySlot(xboxLeftSlotRef.current, xboxSectionRef.current),
      ctrlCenter: cacheStickySlot(controllerCenterSlotRef.current, controllerSectionRef.current),
      ctrlRight: cacheStickySlot(controllerRightSlotRef.current, controllerSectionRef.current),
    };
  }, []);

  const syncStageFromDom = useCallback(() => {
    const cache = cachedSlotsRef.current;
    if (!cache) return;

    const scrollY = window.scrollY;
    const vh = cache.vh;

    const hero = evalHeroSlot(cache.hero, scrollY, vh);
    const pcCenter = evalStickySlot(cache.pcCenter, scrollY, vh);
    const pcLeft = evalStickySlot(cache.pcLeft, scrollY, vh);
    const ps5Center = evalStickySlot(cache.ps5Center, scrollY, vh);
    const ps5Right = evalStickySlot(cache.ps5Right, scrollY, vh);
    const kbCenter = evalStickySlot(cache.kbCenter, scrollY, vh);
    const kbLeft = evalStickySlot(cache.kbLeft, scrollY, vh);
    const mouseCenter = evalStickySlot(cache.mouseCenter, scrollY, vh);
    const mouseRight = evalStickySlot(cache.mouseRight, scrollY, vh);
    const xboxCenter = evalStickySlot(cache.xboxCenter, scrollY, vh);
    const xboxLeft = evalStickySlot(cache.xboxLeft, scrollY, vh);
    const ctrlCenter = evalStickySlot(cache.ctrlCenter, scrollY, vh);
    const ctrlRight = evalStickySlot(cache.ctrlRight, scrollY, vh);

    const {
      heroToPc,
      pcSplit,
      pcToPs5,
      ps5Split,
      ps5ToKeyboard,
      keyboardSplit,
      keyboardToMouse,
      mouseSplit,
      mouseToXbox,
      xboxSplit,
      xboxToController,
      controllerSplit,
    } = progressRef.current;

    // 1. Hero -> PC Center -> PC Left
    const pcIntro = lerpSlot(hero, pcCenter, heroToPc);
    const pcSettled = lerpSlot(pcIntro, pcLeft, pcSplit);

    // 2. Shared PC -> PS5 handoff carrier
    const pcPs5Carrier = lerpSlot(pcSettled, ps5Center, pcToPs5);
    const pcPs5Turn = Math.sin(pcToPs5 * Math.PI) * 0.9;

    const pcOpacity = handoffExit(pcToPs5);

    stageRef.current.screenX = pcPs5Carrier.cx;
    stageRef.current.screenY = pcPs5Carrier.cy;
    stageRef.current.heightFraction = pcPs5Carrier.hf;
    stageRef.current.scrollYaw = heroToPc * 0.25 + pcSplit * 0.35 + pcPs5Turn;
    stageRef.current.opacity = pcOpacity;
    stageRef.current.visible =
      pcOpacity > 0.01 &&
      pcPs5Carrier.cy > -0.6 &&
      pcPs5Carrier.cy < 1.6;

    // 3. PS5 Center -> PS5 Right -> Shared PS5 -> Keyboard handoff carrier
    const ps5Settled = lerpSlot(pcPs5Carrier, ps5Right, ps5Split);
    const ps5KbCarrier = lerpSlot(ps5Settled, kbCenter, ps5ToKeyboard);
    const ps5KbTurn = Math.sin(ps5ToKeyboard * Math.PI) * 0.9;

    const ps5Opacity = handoffEnter(pcToPs5) * handoffExit(ps5ToKeyboard);

    ps5StageRef.current.screenX = ps5KbCarrier.cx;
    ps5StageRef.current.screenY = ps5KbCarrier.cy;
    ps5StageRef.current.heightFraction = ps5KbCarrier.hf;
    ps5StageRef.current.scrollYaw =
      -0.65 * (1 - pcToPs5) + pcPs5Turn - ps5Split * 0.2 + ps5KbTurn;
    ps5StageRef.current.opacity = ps5Opacity;
    ps5StageRef.current.visible =
      ps5Opacity > 0.01 &&
      ps5KbCarrier.cy > -0.6 &&
      ps5KbCarrier.cy < 1.6;

    // 4. Keyboard Center -> Keyboard Left -> Shared Keyboard -> Mouse handoff carrier
    const kbSettled = lerpSlot(ps5KbCarrier, kbLeft, keyboardSplit);
    const kbMouseCarrier = lerpSlot(kbSettled, mouseCenter, keyboardToMouse);
    const kbMouseTurn = Math.sin(keyboardToMouse * Math.PI) * 0.9;

    const keyboardOpacity =
      handoffEnter(ps5ToKeyboard) * handoffExit(keyboardToMouse);

    keyboardStageRef.current.screenX = kbMouseCarrier.cx;
    keyboardStageRef.current.screenY = kbMouseCarrier.cy;
    keyboardStageRef.current.heightFraction = kbMouseCarrier.hf;
    keyboardStageRef.current.scrollYaw =
      -0.55 * (1 - ps5ToKeyboard) +
      ps5KbTurn -
      keyboardSplit * 0.12 +
      kbMouseTurn;
    keyboardStageRef.current.opacity = keyboardOpacity;
    keyboardStageRef.current.visible =
      keyboardOpacity > 0.01 &&
      kbMouseCarrier.cy > -0.6 &&
      kbMouseCarrier.cy < 1.6;

    // 5. Mouse Center -> Mouse Right -> Shared Mouse -> Xbox handoff carrier
    const mouseSettled = lerpSlot(kbMouseCarrier, mouseRight, mouseSplit);
    const mouseXboxCarrier = lerpSlot(mouseSettled, xboxCenter, mouseToXbox);
    const mouseXboxTurn = Math.sin(mouseToXbox * Math.PI) * 0.9;

    const mouseOpacity =
      handoffEnter(keyboardToMouse) * handoffExit(mouseToXbox);

    mouseStageRef.current.screenX = mouseXboxCarrier.cx;
    mouseStageRef.current.screenY = mouseXboxCarrier.cy;
    mouseStageRef.current.heightFraction = mouseXboxCarrier.hf;
    mouseStageRef.current.scrollYaw =
      -0.6 * (1 - keyboardToMouse) +
      kbMouseTurn +
      mouseSplit * 0.15 +
      mouseXboxTurn;
    mouseStageRef.current.opacity = mouseOpacity;
    mouseStageRef.current.visible =
      mouseOpacity > 0.01 &&
      mouseXboxCarrier.cy > -0.6 &&
      mouseXboxCarrier.cy < 1.6;

    // 6. Xbox Center -> Xbox Left -> Shared Xbox -> Controller handoff carrier
    const xboxSettled = lerpSlot(mouseXboxCarrier, xboxLeft, xboxSplit);
    const xboxCtrlCarrier = lerpSlot(
      xboxSettled,
      ctrlCenter,
      xboxToController
    );
    const xboxCtrlTurn = Math.sin(xboxToController * Math.PI) * 0.9;

    const xboxOpacity =
      handoffEnter(mouseToXbox) * handoffExit(xboxToController);

    xboxStageRef.current.screenX = xboxCtrlCarrier.cx;
    xboxStageRef.current.screenY = xboxCtrlCarrier.cy;
    xboxStageRef.current.heightFraction = xboxCtrlCarrier.hf;
    xboxStageRef.current.scrollYaw =
      -0.55 * (1 - mouseToXbox) +
      mouseXboxTurn -
      xboxSplit * 0.15 +
      xboxCtrlTurn;
    xboxStageRef.current.opacity = xboxOpacity;
    xboxStageRef.current.visible =
      xboxOpacity > 0.01 &&
      xboxCtrlCarrier.cy > -0.6 &&
      xboxCtrlCarrier.cy < 1.6;

    // 7. Controller inherits Xbox carrier at center, then glides to Controller Right
    const finalCtrlSlot = lerpSlot(
      xboxCtrlCarrier,
      ctrlRight,
      controllerSplit
    );
    const controllerOpacity = handoffEnter(xboxToController);

    controllerStageRef.current.screenX = finalCtrlSlot.cx;
    controllerStageRef.current.screenY = finalCtrlSlot.cy;
    controllerStageRef.current.heightFraction = finalCtrlSlot.hf;
    controllerStageRef.current.scrollYaw =
      -0.55 * (1 - xboxToController) + xboxCtrlTurn + controllerSplit * 0.15;
    controllerStageRef.current.opacity = controllerOpacity;
    controllerStageRef.current.visible =
      controllerOpacity > 0.01 &&
      finalCtrlSlot.cy > -0.6 &&
      finalCtrlSlot.cy < 1.6;
  }, []);

  // Unified active-model drag fallback so models remain draggable even mid-transition
  useEffect(() => {
    let activeKey:
      | "pc"
      | "ps5"
      | "keyboard"
      | "mouse"
      | "xbox"
      | "controller"
      | null = null;
    let activePointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const getDragByKey = (key: NonNullable<typeof activeKey>) => {
      switch (key) {
        case "pc":
          return pcDrag.dragRef.current;
        case "ps5":
          return ps5Drag.dragRef.current;
        case "keyboard":
          return keyboardDrag.dragRef.current;
        case "mouse":
          return mouseDrag.dragRef.current;
        case "xbox":
          return xboxDrag.dragRef.current;
        case "controller":
          return controllerDrag.dragRef.current;
      }
    };

    const isHitOnStage = (
      stage: PcStageState,
      clientX: number,
      clientY: number
    ) => {
      if (!stage.visible || (stage.opacity ?? 1) < 0.25) return false;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const cx = stage.screenX * vw;
      const cy = stage.screenY * vh;
      const halfSpan = Math.max(120, stage.heightFraction * vh * 0.45);
      return (
        Math.abs(clientX - cx) <= halfSpan &&
        Math.abs(clientY - cy) <= halfSpan
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          "a, button, input, textarea, select, header, footer, [data-slot-dragging]"
        )
      ) {
        return;
      }

      // If any slot already started dragging, don't double-handle
      if (
        pcDrag.dragRef.current.isDragging ||
        ps5Drag.dragRef.current.isDragging ||
        keyboardDrag.dragRef.current.isDragging ||
        mouseDrag.dragRef.current.isDragging ||
        xboxDrag.dragRef.current.isDragging ||
        controllerDrag.dragRef.current.isDragging
      ) {
        return;
      }

      const candidates: Array<[NonNullable<typeof activeKey>, PcStageState]> = [
        ["controller", controllerStageRef.current],
        ["xbox", xboxStageRef.current],
        ["mouse", mouseStageRef.current],
        ["keyboard", keyboardStageRef.current],
        ["ps5", ps5StageRef.current],
        ["pc", stageRef.current],
      ];

      for (const [key, stage] of candidates) {
        if (isHitOnStage(stage, e.clientX, e.clientY)) {
          activeKey = key;
          activePointerId = e.pointerId;
          lastX = e.clientX;
          lastY = e.clientY;
          getDragByKey(key).isDragging = true;
          break;
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activeKey || activePointerId !== e.pointerId) return;
      const drag = getDragByKey(activeKey);
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      drag.targetYaw += dx * 0.0085;
      drag.targetPitch = Math.max(
        -0.65,
        Math.min(0.65, drag.targetPitch + dy * 0.0065)
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!activeKey || activePointerId !== e.pointerId) return;
      getDragByKey(activeKey).isDragging = false;
      activeKey = null;
      activePointerId = null;
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [
    pcDrag.dragRef,
    ps5Drag.dragRef,
    keyboardDrag.dragRef,
    mouseDrag.dragRef,
    xboxDrag.dragRef,
    controllerDrag.dragRef,
  ]);

  const syncRafRef = useRef(0);

  const scheduleSync = useCallback(() => {
    if (syncRafRef.current) return;
    syncRafRef.current = window.requestAnimationFrame(() => {
      syncRafRef.current = 0;
      syncStageFromDom();
    });
  }, [syncStageFromDom]);

  // Cache slot geometry on mount/resize; sync coordinates via single coalesced rAF on scroll
  useEffect(() => {
    measureAllSlots();
    syncStageFromDom();

    const onResize = () => {
      measureAllSlots();
      scheduleSync();
    };

    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (syncRafRef.current) window.cancelAnimationFrame(syncRafRef.current);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", onResize);
    };
  }, [measureAllSlots, scheduleSync, syncStageFromDom]);

  useGSAP(
    () => {
      const pcSection = pcSectionRef.current;
      const pcContent = pcContentRef.current;
      const ps5Section = ps5SectionRef.current;
      const ps5Content = ps5ContentRef.current;
      const kbSection = keyboardSectionRef.current;
      const kbContent = keyboardContentRef.current;
      const mouseSection = mouseSectionRef.current;
      const mouseContent = mouseContentRef.current;
      const xboxSection = xboxSectionRef.current;
      const xboxContent = xboxContentRef.current;
      const ctrlSection = controllerSectionRef.current;
      const ctrlContent = controllerContentRef.current;
      if (
        !pcSection ||
        !pcContent ||
        !ps5Section ||
        !ps5Content ||
        !kbSection ||
        !kbContent ||
        !mouseSection ||
        !mouseContent ||
        !xboxSection ||
        !xboxContent ||
        !ctrlSection ||
        !ctrlContent
      ) {
        return;
      }

      if (prefersReducedMotion) {
        gsap.set(
          [
            pcContent,
            ps5Content,
            kbContent,
            mouseContent,
            xboxContent,
            ctrlContent,
          ],
          {
            opacity: 1,
            y: 0,
          }
        );
        progressRef.current.heroToPc = 0;
        progressRef.current.pcSplit = 0;
        progressRef.current.pcToPs5 = 0;
        progressRef.current.ps5Split = 0;
        progressRef.current.ps5ToKeyboard = 0;
        progressRef.current.keyboardSplit = 0;
        progressRef.current.keyboardToMouse = 0;
        progressRef.current.mouseSplit = 0;
        progressRef.current.mouseToXbox = 0;
        progressRef.current.xboxSplit = 0;
        progressRef.current.xboxToController = 0;
        progressRef.current.controllerSplit = 0;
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

        ScrollTrigger.create({
          trigger: kbSection,
          start: "top 80%",
          end: "bottom bottom",
          onUpdate: (self) => {
            progressRef.current.ps5ToKeyboard = self.progress > 0.05 ? 1 : 0;
            progressRef.current.keyboardSplit = self.progress > 0.2 ? 1 : 0;
            syncStageFromDom();
          },
          onLeaveBack: () => {
            progressRef.current.ps5ToKeyboard = 0;
            progressRef.current.keyboardSplit = 0;
            syncStageFromDom();
          },
        });

        ScrollTrigger.create({
          trigger: mouseSection,
          start: "top 80%",
          end: "bottom bottom",
          onUpdate: (self) => {
            progressRef.current.keyboardToMouse = self.progress > 0.05 ? 1 : 0;
            progressRef.current.mouseSplit = self.progress > 0.2 ? 1 : 0;
            syncStageFromDom();
          },
          onLeaveBack: () => {
            progressRef.current.keyboardToMouse = 0;
            progressRef.current.mouseSplit = 0;
            syncStageFromDom();
          },
        });

        ScrollTrigger.create({
          trigger: xboxSection,
          start: "top 80%",
          end: "bottom bottom",
          onUpdate: (self) => {
            progressRef.current.mouseToXbox = self.progress > 0.05 ? 1 : 0;
            progressRef.current.xboxSplit = self.progress > 0.2 ? 1 : 0;
            syncStageFromDom();
          },
          onLeaveBack: () => {
            progressRef.current.mouseToXbox = 0;
            progressRef.current.xboxSplit = 0;
            syncStageFromDom();
          },
        });

        ScrollTrigger.create({
          trigger: ctrlSection,
          start: "top 80%",
          end: "bottom bottom",
          onUpdate: (self) => {
            progressRef.current.xboxToController =
              self.progress > 0.05 ? 1 : 0;
            progressRef.current.controllerSplit = self.progress > 0.2 ? 1 : 0;
            syncStageFromDom();
          },
          onLeaveBack: () => {
            progressRef.current.xboxToController = 0;
            progressRef.current.controllerSplit = 0;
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
          onEnter: () => {
            unlockModel("ps5");
            preloadModel("keyboard");
          },
          onUpdate: scheduleSync,
        },
      });

      // Phase 2: Slide PC from center -> left while revealing PC Section content on right
      const pcSplitTl = gsap.timeline({
        scrollTrigger: {
          trigger: pcSection,
          start: "top top",
          end: "62% bottom",
          scrub: 0.55,
          onEnter: () => unlockModel("ps5"),
          onUpdate: scheduleSync,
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
          onEnter: () => {
            unlockModel("ps5");
            unlockModel("keyboard");
            preloadModel("mouse");
          },
          onUpdate: scheduleSync,
        },
      });

      // Phase 4: PS5 glides from center -> right while revealing PS5 content on left
      const ps5SplitTl = gsap.timeline({
        scrollTrigger: {
          trigger: ps5Section,
          start: "top top",
          end: "62% bottom",
          scrub: 0.55,
          onEnter: () => unlockModel("keyboard"),
          onUpdate: scheduleSync,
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

      // Phase 5: PS5 travels down with scroll and transforms into Keyboard at Keyboard Section center
      gsap.to(progressRef.current, {
        ps5ToKeyboard: 1,
        ease: "none",
        scrollTrigger: {
          trigger: kbSection,
          start: "top 95%",
          end: "top top",
          scrub: 0.45,
          onEnter: () => {
            unlockModel("keyboard");
            unlockModel("mouse");
            preloadModel("xbox");
          },
          onUpdate: scheduleSync,
        },
      });

      // Phase 6: Keyboard glides from center -> left while revealing Keyboard content on right
      const kbSplitTl = gsap.timeline({
        scrollTrigger: {
          trigger: kbSection,
          start: "top top",
          end: "62% bottom",
          scrub: 0.55,
          onEnter: () => unlockModel("mouse"),
          onUpdate: scheduleSync,
        },
      });

      kbSplitTl
        .to(
          progressRef.current,
          {
            keyboardSplit: 1,
            ease: "power2.inOut",
            duration: 1,
          },
          0
        )
        .fromTo(
          kbContent,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.75 },
          0.25
        );

      // Phase 7: Keyboard travels down with scroll and transforms into Mouse at Mouse Section center
      gsap.to(progressRef.current, {
        keyboardToMouse: 1,
        ease: "none",
        scrollTrigger: {
          trigger: mouseSection,
          start: "top 95%",
          end: "top top",
          scrub: 0.45,
          onEnter: () => {
            unlockModel("mouse");
            unlockModel("xbox");
            preloadModel("controller");
          },
          onUpdate: scheduleSync,
        },
      });

      // Phase 8: Mouse glides from center -> right while revealing Mouse content on left
      const mouseSplitTl = gsap.timeline({
        scrollTrigger: {
          trigger: mouseSection,
          start: "top top",
          end: "62% bottom",
          scrub: 0.55,
          onEnter: () => unlockModel("xbox"),
          onUpdate: scheduleSync,
        },
      });

      mouseSplitTl
        .to(
          progressRef.current,
          {
            mouseSplit: 1,
            ease: "power2.inOut",
            duration: 1,
          },
          0
        )
        .fromTo(
          mouseContent,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.75 },
          0.25
        );

      // Phase 9: Mouse travels down with scroll and transforms into Xbox at Xbox Section center
      gsap.to(progressRef.current, {
        mouseToXbox: 1,
        ease: "none",
        scrollTrigger: {
          trigger: xboxSection,
          start: "top 95%",
          end: "top top",
          scrub: 0.45,
          onEnter: () => {
            unlockModel("xbox");
            unlockModel("controller");
          },
          onUpdate: scheduleSync,
        },
      });

      // Phase 10: Xbox glides from center -> left while revealing Xbox & PS content on right
      const xboxSplitTl = gsap.timeline({
        scrollTrigger: {
          trigger: xboxSection,
          start: "top top",
          end: "62% bottom",
          scrub: 0.55,
          onEnter: () => unlockModel("controller"),
          onUpdate: scheduleSync,
        },
      });

      xboxSplitTl
        .to(
          progressRef.current,
          {
            xboxSplit: 1,
            ease: "power2.inOut",
            duration: 1,
          },
          0
        )
        .fromTo(
          xboxContent,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.75 },
          0.25
        );

      // Phase 11: Xbox travels down with scroll and transforms into Controller at Controller Section center
      gsap.to(progressRef.current, {
        xboxToController: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ctrlSection,
          start: "top 95%",
          end: "top top",
          scrub: 0.45,
          onEnter: () => unlockModel("controller"),
          onUpdate: scheduleSync,
        },
      });

      // Pause SharedPcStage when user scrolls completely past the 3D showcase into Footer
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top bottom",
        end: "bottom top",
        onEnter: () => setIsStageActive(true),
        onEnterBack: () => setIsStageActive(true),
        onLeave: () => setIsStageActive(false),
        onLeaveBack: () => setIsStageActive(false),
      });

      // Phase 12: Controller glides from center -> right while revealing Controller content on left
      const ctrlSplitTl = gsap.timeline({
        scrollTrigger: {
          trigger: ctrlSection,
          start: "top top",
          end: "62% bottom",
          scrub: 0.55,
          onUpdate: scheduleSync,
        },
      });

      ctrlSplitTl
        .to(
          progressRef.current,
          {
            controllerSplit: 1,
            ease: "power2.inOut",
            duration: 1,
          },
          0
        )
        .fromTo(
          ctrlContent,
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.75 },
          0.25
        );
    },
    {
      scope: rootRef,
      dependencies: [
        prefersReducedMotion,
        syncStageFromDom,
        scheduleSync,
        preloadModel,
        unlockModel,
      ],
    }
  );

  return (
    <div ref={rootRef} className="relative w-full bg-[#08090D]">
      {/* Single persistent 3D Canvas initialized after Navbar & LightRays are ready */}
      {isNavbarComplete && isLightRaysReady && (
        <SharedPcStage
          isFloatingActive={isFloatingActive}
          isStageActive={isStageActive}
          stageRef={stageRef}
          ps5StageRef={ps5StageRef}
          keyboardStageRef={keyboardStageRef}
          mouseStageRef={mouseStageRef}
          xboxStageRef={xboxStageRef}
          controllerStageRef={controllerStageRef}
          pcDragRef={pcDrag.dragRef}
          ps5DragRef={ps5Drag.dragRef}
          keyboardDragRef={keyboardDrag.dragRef}
          mouseDragRef={mouseDrag.dragRef}
          xboxDragRef={xboxDrag.dragRef}
          controllerDragRef={controllerDrag.dragRef}
          mountedModels={mountedModels}
        />
      )}

      <HeroSection
        visualSlotRef={heroSlotRef}
        dragHandlers={pcDrag.handlers}
        onRevealComplete={() => setIsFloatingActive(true)}
      />

      <GearMarqueeSection />

      {/* Continuous shared Antigravity particle field across all 6 product sections */}
      <div
        ref={showcaseBgRef}
        className="gearly-showcase-antigravity relative w-full bg-[#08090D]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
            {isNavbarComplete && isLightRaysReady && (
              <Antigravity
                regionRef={showcaseBgRef}
                count={210}
                magnetRadius={175}
                particleSize={1}
                waveSpeed={0.55}
                clickRipple
              />
            )}
          </div>
        </div>

        <PcSection
          sectionRef={pcSectionRef}
          centerSlotRef={pcCenterSlotRef}
          targetSlotRef={pcLeftSlotRef}
          contentRef={pcContentRef}
          dragHandlers={pcDrag.handlers}
        />

        <Ps5Section
          sectionRef={ps5SectionRef}
          centerSlotRef={ps5CenterSlotRef}
          targetSlotRef={ps5RightSlotRef}
          contentRef={ps5ContentRef}
          dragHandlers={ps5Drag.handlers}
        />

        <KeyboardSection
          sectionRef={keyboardSectionRef}
          centerSlotRef={keyboardCenterSlotRef}
          targetSlotRef={keyboardLeftSlotRef}
          contentRef={keyboardContentRef}
          dragHandlers={keyboardDrag.handlers}
        />

        <MouseSection
          sectionRef={mouseSectionRef}
          centerSlotRef={mouseCenterSlotRef}
          targetSlotRef={mouseRightSlotRef}
          contentRef={mouseContentRef}
          dragHandlers={mouseDrag.handlers}
        />

        <XboxPsSection
          sectionRef={xboxSectionRef}
          centerSlotRef={xboxCenterSlotRef}
          targetSlotRef={xboxLeftSlotRef}
          contentRef={xboxContentRef}
          dragHandlers={xboxDrag.handlers}
        />

        <XboxControllerSection
          sectionRef={controllerSectionRef}
          centerSlotRef={controllerCenterSlotRef}
          targetSlotRef={controllerRightSlotRef}
          contentRef={controllerContentRef}
          dragHandlers={controllerDrag.handlers}
        />
      </div>
    </div>
  );
}
