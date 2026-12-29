"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { useIntroSequence } from "@/components/animations/IntroSequenceProvider";
import { useSmoothScroll } from "@/components/animations/SmoothScrollProvider";
import { NAV_ITEMS } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { NavLink3D } from "./NavLink3D";

gsap.registerPlugin(useGSAP);

/**
 * Premium animated GEARLY pill navigation bar.
 * Entrance sequence:
 * 1. Supplied GEARLY logo reveals horizontally centered at the header's top position.
 * 2. Pill backdrop expands horizontally from center while the logo glides left
 *    and navigation links stagger in toward the right.
 * 3. Remains a centered sticky pill with refined glassmorphism on scroll.
 */
export function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const pillBackdropRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  const [activeId, setActiveId] = useState<string>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDrawerClosing, setIsDrawerClosing] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const isHiddenRef = useRef(false);
  const mobileOpenRef = useRef(false);
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollTo } = useSmoothScroll();
  const { isPreloaderComplete, markNavbarComplete } = useIntroSequence();

  useEffect(() => {
    const sectionIds = ["home", ...NAV_ITEMS.map((item) => item.id)];
    const elements = sectionIds
      .map((id) => ({ id, el: document.getElementById(id) }))
      .filter((entry): entry is { id: string; el: HTMLElement } => Boolean(entry.el));

    let rafId = 0;

    const setNavbarHidden = (next: boolean) => {
      if (isHiddenRef.current === next) return;
      isHiddenRef.current = next;
      setIsHidden(next);
      const tl = entranceTlRef.current;
      if (!tl) return;
      if (next) {
        tl.timeScale(1.45).reverse();
      } else {
        tl.timeScale(1.2).play();
      }
    };

    const updateActive = () => {
      rafId = 0;
      const y = window.scrollY;
      const scrolled = y > 24;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));

      const heroEl = elements.find((e) => e.id === "home")?.el;
      const heroThreshold = heroEl
        ? Math.max(120, heroEl.offsetHeight * 0.45)
        : window.innerHeight * 0.45;
      if (!mobileOpenRef.current) {
        setNavbarHidden(y > heroThreshold);
      }

      const probeY = window.innerHeight * 0.45;
      let currentId = "home";

      for (const { id, el } of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          currentId = id;
          break;
        }
      }

      setActiveId((prev) => (prev === currentId ? prev : currentId));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const setDrawerOpen = (next: boolean) => {
    mobileOpenRef.current = next;
    if (!next && mobileOpen) {
      setIsDrawerClosing(true);
    }
    setMobileOpen(next);
  };

  const handleNavClick = (id: string) => {
    setActiveId(id);
    setDrawerOpen(false);
    if (id === "home") {
      scrollTo(0);
      return;
    }
    scrollTo(`#${id}`);
  };

  useGSAP(
    () => {
      if (!isPreloaderComplete) return;

      const logo = logoRef.current;
      const pillBackdrop = pillBackdropRef.current;
      const navItems = navListRef.current?.querySelectorAll("li");
      const mobileTrigger = mobileTriggerRef.current;

      if (!logo) return;

      if (prefersReducedMotion) {
        gsap.set(logo, { x: 0, scale: 1, opacity: 1 });
        if (pillBackdrop) gsap.set(pillBackdrop, { scaleX: 1, opacity: 1 });
        if (navItems?.length) gsap.set(navItems, { x: 0, opacity: 1 });
        if (mobileTrigger) gsap.set(mobileTrigger, { x: 0, opacity: 1 });
        markNavbarComplete();
        return;
      }

      // Compute horizontal-only offset to center the logo within the header row
      const rect = logo.getBoundingClientRect();
      const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);

      const tl = gsap.timeline({
        onComplete: markNavbarComplete,
      });
      entranceTlRef.current = tl;

      // Part 1: Logo reveals at the header's top position (never vertical center)
      tl.fromTo(
        logo,
        { x: dx, y: 0, scale: 0.8, opacity: 0 },
        {
          x: dx,
          y: 0,
          scale: 1.15,
          opacity: 1,
          duration: 0.85,
          ease: "power3.out",
        }
      );

      // Part 2: Pill expands horizontally from center as logo settles on the left
      tl.to(logo, {
        x: 0,
        scale: 1,
        duration: 0.9,
        ease: "expo.inOut",
      });

      if (pillBackdrop) {
        tl.fromTo(
          pillBackdrop,
          { scaleX: 0.18, opacity: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.85,
            ease: "expo.inOut",
          },
          "<"
        );
      }

      if (navItems?.length) {
        tl.fromTo(
          navItems,
          { x: -20, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.055,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.55"
        );
      }

      if (mobileTrigger) {
        tl.fromTo(
          mobileTrigger,
          { x: -16, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.55"
        );
      }
    },
    {
      scope: headerRef,
      dependencies: [isPreloaderComplete, prefersReducedMotion, markNavbarComplete],
    }
  );

  return (
    <header
      ref={headerRef}
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 px-4 pt-4 sm:px-6 sm:pt-5"
    >
      <div
        className={cn(
          "relative mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between px-5 sm:h-[60px] sm:px-7",
          isHidden && !mobileOpen ? "pointer-events-none" : "pointer-events-auto"
        )}
      >
        {/* Pill Glassmorphism Backdrop Layer */}
        <div
          ref={pillBackdropRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 origin-center rounded-full border opacity-0 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300",
            isScrolled
              ? "border-white/[0.12] bg-[#08090D]/90 shadow-[0_14px_40px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl"
              : "border-white/[0.08] bg-[#08090D]/75 shadow-[0_8px_28px_-12px_rgba(0,0,0,0.65)] backdrop-blur-md"
          )}
        />

        <nav
          aria-label="Primary navigation"
          className="relative z-10 flex w-full items-center justify-between"
        >
          {/* Supplied GEARLY Logo (Left) */}
          <Link
            ref={logoRef}
            href="/"
            prefetch={false}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("home");
            }}
            aria-label="GEARLY Home"
            aria-current={activeId === "home" ? "page" : undefined}
            className="inline-flex shrink-0 cursor-pointer items-center rounded-sm opacity-0 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gearly-logo.png"
              alt="GEARLY logo"
              width={44}
              height={33}
              className="h-7 w-auto object-contain brightness-0 invert sm:h-8"
            />
          </Link>

          {/* Desktop & Tablet Navigation Links (Right) */}
          <ul
            ref={navListRef}
            className="hidden items-center md:flex md:gap-4 lg:gap-6 xl:gap-8"
          >
            {NAV_ITEMS.map((item) => (
              <li key={item.id} className="opacity-0 will-change-transform">
                <NavLink3D
                  label={item.label}
                  href={item.href}
                  isActive={activeId === item.id}
                  onClick={() => handleNavClick(item.id)}
                />
              </li>
            ))}
          </ul>

          {/* Mobile Menu Trigger with Smooth Hamburger <-> X Morph */}
          <button
            ref={mobileTriggerRef}
            type="button"
            onClick={() => setDrawerOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="gearly-mobile-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-[#111319] text-[#F5F5F5] opacity-0 transition-colors hover:border-white/[0.45] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] md:hidden"
          >
            <span aria-hidden="true" className="relative h-4 w-4">
              <motion.span
                initial={false}
                animate={
                  mobileOpen
                    ? { top: "7px", rotate: 45 }
                    : { top: "2px", rotate: 0 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.28,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute left-0 h-[1.5px] w-4 rounded-full bg-current"
              />
              <motion.span
                initial={false}
                animate={
                  mobileOpen
                    ? { opacity: 0, scaleX: 0 }
                    : { opacity: 1, scaleX: 1 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.2,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ top: "7px" }}
                className="absolute left-0 h-[1.5px] w-4 rounded-full bg-current"
              />
              <motion.span
                initial={false}
                animate={
                  mobileOpen
                    ? { top: "7px", rotate: -45 }
                    : { top: "12px", rotate: 0 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.28,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute left-0 h-[1.5px] w-4 rounded-full bg-current"
              />
            </span>
          </button>
        </nav>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence
        onExitComplete={() => {
          setIsDrawerClosing(false);
        }}
      >
        {mobileOpen && (
          <motion.div
            id="gearly-mobile-menu"
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -16 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }
            }
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "fixed inset-x-0 top-20 bottom-0 z-40 flex flex-col justify-between bg-[#08090D]/95 px-6 py-8 backdrop-blur-xl md:hidden",
              isDrawerClosing ? "pointer-events-none" : "pointer-events-auto"
            )}
          >
            <ul className="flex flex-col gap-2">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeId === item.id;
                return (
                  <motion.li
                    key={item.id}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, x: -16 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -12 }
                    }
                    transition={{
                      duration: 0.28,
                      delay: prefersReducedMotion ? 0 : idx * 0.035,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <Link
                      href={item.href}
                      prefetch={false}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={cn(
                        "flex cursor-pointer items-center justify-between border-b border-white/[0.06] py-4 text-lg font-semibold tracking-[0.14em] uppercase transition-colors",
                        isActive
                          ? "text-[#F5F5F5]"
                          : "text-[#A0A6B2] active:text-[#F5F5F5]"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="gearly-rainbow-bg h-2 w-2 rounded-full"
                        />
                      )}
                    </Link>
                  </motion.li>
                );
              })}
            </ul>

            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#9297A3]">
              GEARLY // Gear Up. Game On.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
