"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { LetterSwap3D } from "@/components/ui/LetterSwap3D";
import { SpecularButton } from "@/components/ui/SpecularButton";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </svg>
  );
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

gsap.registerPlugin(ScrollTrigger, useGSAP);

const EXPLORE_LINKS = [
  { label: "Home", href: "/#" },
  { label: "PC", href: "#pc" },
  { label: "PS5", href: "#ps5" },
  { label: "Keyboards", href: "#keyboard" },
  { label: "Mice", href: "#mouse" },
  { label: "Xbox & PlayStation", href: "#xbox-ps" },
  { label: "Xbox Controllers", href: "#xbox-controller" },
] as const;

const SUPPORT_ITEMS = [
  "Contact Us",
  "FAQs",
  "Shipping Information",
  "Returns & Refunds",
  "Privacy Policy",
  "Terms & Conditions",
] as const;

const SOCIAL_LINKS = [
  { label: "GEARLY on Instagram", Icon: InstagramIcon },
  { label: "GEARLY on YouTube", Icon: YoutubeIcon },
  { label: "GEARLY on GitHub", Icon: GithubIcon },
] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Full-width GEARLY Footer with 4-column responsive layout,
 * subtle viewport entrance, and frontend-validated newsletter preview.
 */
export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer) return;

      const cols = footer.querySelectorAll("[data-footer-reveal]");

      if (prefersReducedMotion) {
        gsap.set(cols, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        cols,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: footer,
            start: "top 88%",
            once: true,
          },
        }
      );
    },
    { scope: footerRef, dependencies: [prefersReducedMotion] }
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_REGEX.test(trimmed)) {
      setFeedback({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message:
        "Email validated. Newsletter signups are preview-only in this frontend showcase.",
    });
    setEmail("");
  };

  return (
    <footer
      ref={footerRef}
      aria-label="GEARLY Footer"
      className="relative z-30 w-full border-t border-white/[0.08] bg-[#08090D]"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 pt-16 pb-10 sm:px-8 sm:pt-20 sm:pb-12 lg:px-12">
        {/* 4-Column Desktop / 2-Column Tablet / 1-Column Mobile Grid */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Column 1 — Brand */}
          <div
            data-footer-reveal
            className="flex flex-col items-start gap-5 opacity-0 lg:col-span-4"
          >
            <Link
              href="/#"
              prefetch={false}
              aria-label="GEARLY Home"
              className="inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gearly-logo.png"
                alt="GEARLY logo"
                width={48}
                height={36}
                className="h-8 w-auto object-contain brightness-0 invert"
              />
            </Link>

            <span className="gearly-rainbow-text font-mono text-xs uppercase tracking-[0.2em]">
              Gear Up. Game On.
            </span>

            <p className="max-w-[34ch] text-sm leading-relaxed text-[#A8AEBA]">
              Premium gaming gear built for players who demand more from every
              session.
            </p>

            <div className="flex items-center gap-3 pt-1">
              {SOCIAL_LINKS.map(({ label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  title={`${label} (coming soon)`}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-[#111319] text-[#A0A6B2] transition-[color,border-color,transform,background-color] duration-250 hover:-translate-y-0.5 hover:border-white/[0.45] hover:bg-[#191C24] hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5]"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          {/* Column 2 — Explore */}
          <nav
            data-footer-reveal
            aria-label="Explore GEARLY"
            className="flex flex-col gap-4 opacity-0 lg:col-span-2"
          >
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#F5F5F5]">
              EXPLORE
            </h2>
            <ul className="flex flex-col gap-2.5">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    aria-label={item.label}
                    className="group inline-flex cursor-pointer items-center rounded-sm py-0.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D]"
                  >
                    <LetterSwap3D label={item.label} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3 — Support */}
          <div
            data-footer-reveal
            className="flex flex-col gap-4 opacity-0 lg:col-span-3"
          >
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#F5F5F5]">
              SUPPORT
            </h2>
            <ul className="flex flex-col gap-2.5">
              {SUPPORT_ITEMS.map((label) => (
                <li key={label}>
                  <span
                    tabIndex={0}
                    aria-disabled="true"
                    aria-label={label}
                    title="Coming soon"
                    className="group inline-flex cursor-default items-center rounded-sm py-0.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#08090D]"
                  >
                    <LetterSwap3D
                      label={label}
                      defaultColorClass="text-[#9297A3]/80 motion-reduce:group-hover:text-[#F5F5F5]"
                    />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Newsletter */}
          <div
            data-footer-reveal
            className="flex flex-col gap-4 opacity-0 lg:col-span-3"
          >
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#F5F5F5]">
              STAY IN THE GAME
            </h2>

            <p className="text-sm leading-relaxed text-[#A8AEBA]">
              Get updates on new gear, exclusive drops, and gaming essentials.
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-3 pt-1"
            >
              <label htmlFor="gearly-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="gearly-newsletter-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="you@example.com"
                className="h-12 w-full rounded-full border border-white/[0.12] bg-[#111319] px-5 text-sm text-[#F5F5F5] placeholder:text-[#9297A3]/60 transition-[border-color,box-shadow,background-color] duration-250 focus:border-white/60 focus:bg-[#141720] focus:outline-none focus:ring-2 focus:ring-white/20"
              />

              <SpecularButton
                type="submit"
                className="h-11 w-full justify-center px-6"
              >
                <span>Subscribe</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </SpecularButton>

              {feedback && (
                <p
                  role="status"
                  aria-live="polite"
                  className={
                    feedback.type === "error"
                      ? "text-xs text-rose-400"
                      : "text-xs text-[#F5F5F5]"
                  }
                >
                  {feedback.message}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          data-footer-reveal
          className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-8 opacity-0 sm:flex-row sm:items-center"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9297A3]">
            © 2026 GEARLY. ALL RIGHTS RESERVED.
          </p>
          <p className="gearly-rainbow-text font-mono text-[11px] uppercase tracking-[0.18em]">
            GEAR UP. GAME ON.
          </p>
        </div>
      </div>
    </footer>
  );
}
