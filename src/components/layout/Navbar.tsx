"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { NavLink3D } from "./NavLink3D";

gsap.registerPlugin(useGSAP);

/**
 * Premium animated GEARLY navigation bar.
 * Entrance sequence:
 * 1. Supplied GEARLY logo reveals centered in the viewport.
 * 2. Logo glides smoothly to the left while the navbar expands outward
 *    and navigation links stagger in from center toward the right.
 */
export function Navbar() {
  const headerRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  const [activeId, setActiveId] = useState<string>(NAV_ITEMS[0].id);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const logo = logoRef.current;
      const backdrop = backdropRef.current;
      const navItems = navListRef.current?.querySelectorAll("li");
      const mobileTrigger = mobileTriggerRef.current;

      if (!logo) return;

      if (prefersReducedMotion) {
        gsap.set(logo, { x: 0, y: 0, scale: 1, opacity: 1 });
        if (backdrop) gsap.set(backdrop, { opacity: 1 });
        if (navItems?.length) gsap.set(navItems, { x: 0, opacity: 1 });
        if (mobileTrigger) gsap.set(mobileTrigger, { x: 0, opacity: 1 });
        return;
      }

      // Measure logo's final top-left slot to compute exact viewport-center offset
      const rect = logo.getBoundingClientRect();
      const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
      const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);

      const tl = gsap.timeline();

      // Part 1: Centered logo scale & opacity reveal (no bounce)
      tl.fromTo(
        logo,
        { x: dx, y: dy, scale: 0.78, opacity: 0 },
        {
          x: dx,
          y: dy,
          scale: 1.4,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
        }
      );

      // Part 2: Logo glides to top-left while navbar expands outward
      tl.to(logo, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.95,
        ease: "expo.inOut",
      });

      if (backdrop) {
        tl.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.7, ease: "power2.out" },
          "-=0.65"
        );
      }

      if (navItems?.length) {
        tl.fromTo(
          navItems,
          { x: -24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.055,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.6"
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
          "-=0.6"
        );
      }
    },
    { scope: headerRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <header
      ref={headerRef}
      className="fixed top-0 right-0 left-0 z-50 h-20 overflow-x-clip"
    >
      {/* Frosted Obsidian Navbar Backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border-b border-white/[0.06] bg-[#08090D]/80 opacity-0 backdrop-blur-md"
      />

      <nav
        aria-label="Primary navigation"
        className="relative mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        {/* Supplied GEARLY Logo (Left) */}
        <Link
          ref={logoRef}
          href="/"
          aria-label="GEARLY Home"
          className="relative z-10 inline-flex shrink-0 items-center opacity-0 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D] rounded-sm"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/gearly-logo.png"
            alt="GEARLY"
            width={48}
            height={36}
            className="h-8 w-auto object-contain brightness-0 invert sm:h-9"
          />
        </Link>

        {/* Desktop & Tablet Navigation Links (Right) */}
        <ul
          ref={navListRef}
          className="hidden items-center md:flex md:gap-4 lg:gap-7 xl:gap-9"
        >
          {NAV_ITEMS.map((item) => (
            <li key={item.id} className="opacity-0 will-change-transform">
              <NavLink3D
                label={item.label}
                href={item.href}
                isActive={activeId === item.id}
                onClick={() => setActiveId(item.id)}
              />
            </li>
          ))}
        </ul>

        {/* Mobile Menu Trigger */}
        <button
          ref={mobileTriggerRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="gearly-mobile-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.1] bg-[#111319] text-[#F5F5F5] opacity-0 transition-colors hover:border-[#C6FF3D]/50 hover:text-[#C6FF3D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="gearly-mobile-menu"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-20 bottom-0 z-40 flex flex-col justify-between bg-[#08090D]/95 px-6 py-8 backdrop-blur-xl md:hidden"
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
                    transition={{
                      duration: 0.3,
                      delay: prefersReducedMotion ? 0 : idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => {
                        setActiveId(item.id);
                        setMobileOpen(false);
                      }}
                      className={cn(
                        "flex items-center justify-between border-b border-white/[0.06] py-4 text-lg font-semibold tracking-[0.14em] uppercase transition-colors",
                        isActive
                          ? "text-[#C6FF3D]"
                          : "text-[#F5F5F5] active:text-[#C6FF3D]"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-[#C6FF3D]"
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
