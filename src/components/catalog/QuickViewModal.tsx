"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, X } from "lucide-react";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import type { Product } from "@/data/products";
import { cn } from "@/lib/utils";

export interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

/**
 * Cinematic top-unfolding Quick View overlay for product inspection.
 * Supports Escape key, backdrop click, reduced-motion, and live wishlist sync.
 */
export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist, isHydrated } = useWishlist();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!product) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  const wishlisted = product ? isHydrated && isWishlisted(product.id) : false;

  return (
    <AnimatePresence>
      {product && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gearly-quickview-title"
          className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto px-4 pt-20 pb-10 sm:items-center sm:px-6 sm:py-10"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.28 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#08090D]/82 backdrop-blur-md"
          />

          {/* Top-Unfolding Detail Panel */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -44, scaleY: 0.9, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scaleY: 1, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -32, scaleY: 0.92, scale: 0.98 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{ transformOrigin: "top center" }}
            className="relative z-10 w-full max-w-[920px] overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0E1016] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95),0_0_50px_-24px_rgba(198,255,61,0.2)]"
          >
            {/* Close Button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close Quick View"
              className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-[#111319]/90 text-[#9297A3] transition-[border-color,color,transform] duration-200 hover:border-[#C6FF3D]/60 hover:text-[#F5F5F5] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Large Product Image Focus */}
              <div className="relative flex min-h-[280px] items-center justify-center border-b border-white/[0.08] bg-[#090B0F] p-6 sm:min-h-[360px] sm:p-10 md:col-span-7 md:min-h-[460px] md:border-r md:border-b-0">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(198,255,61,0.08),transparent_65%)]"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.name}
                  className="relative z-10 max-h-[360px] w-full object-contain"
                />
              </div>

              {/* Product Details */}
              <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 md:col-span-5">
                <div className="flex flex-col gap-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#79DCE8]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#79DCE8]"
                    />
                    {product.categoryLabel}
                  </span>

                  <h2
                    id="gearly-quickview-title"
                    className="font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-[#F5F5F5] sm:text-3xl"
                  >
                    {product.name}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <span className="font-mono text-2xl font-semibold text-[#C6FF3D]">
                      {product.formattedPrice}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#151822] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F5F5]">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          product.availability === "Limited Drop"
                            ? "bg-[#C6FF3D]"
                            : "bg-emerald-400"
                        )}
                      />
                      {product.availability}
                    </span>
                  </div>

                  <p className="pt-2 text-sm leading-relaxed text-[#9297A3] sm:text-base">
                    {product.description}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-6">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-pressed={wishlisted}
                    className={cn(
                      "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border px-6 text-sm font-semibold tracking-[0.02em] transition-[border-color,background-color,color,transform] duration-250 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]",
                      wishlisted
                        ? "border-[#C6FF3D] bg-[#C6FF3D]/15 text-[#C6FF3D]"
                        : "border-white/[0.14] bg-[#111319] text-[#F5F5F5] hover:border-[#C6FF3D]/60 hover:text-[#C6FF3D]"
                    )}
                  >
                    <motion.span
                      key={wishlisted ? "qv-saved" : "qv-unsaved"}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { scale: wishlisted ? 0.65 : 0.85 }
                      }
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 520,
                        damping: 24,
                      }}
                      className="inline-flex items-center justify-center"
                    >
                      <Heart
                        className={cn("h-4 w-4", wishlisted && "fill-[#C6FF3D]")}
                        aria-hidden="true"
                      />
                    </motion.span>
                    <span>
                      {wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full border border-white/[0.08] bg-transparent px-6 text-xs font-medium uppercase tracking-[0.16em] text-[#9297A3] transition-colors hover:border-white/[0.2] hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
