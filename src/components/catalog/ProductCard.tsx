"use client";

import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, Heart } from "lucide-react";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import type { Product } from "@/data/products";
import { cn } from "@/lib/utils";

export interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  showCategory?: boolean;
}

/**
 * Reusable hardware catalog card with aspect-preserving product imagery,
 * animated wishlist toggle, and Quick View CTA.
 */
export const ProductCard = memo(function ProductCard({
  product,
  onQuickView,
  showCategory = false,
}: ProductCardProps) {
  const { isWishlisted, toggleWishlist, isHydrated } = useWishlist();
  const prefersReducedMotion = useReducedMotion();
  const wishlisted = isHydrated && isWishlisted(product.id);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111319] transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#C6FF3D]/35 hover:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.85),0_0_30px_-15px_rgba(198,255,61,0.16)] motion-reduce:hover:translate-y-0">
      {/* Studio Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/[0.06] bg-[#0B0D12]">
        {/* Subtle studio radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(198,255,61,0.06),transparent_68%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="relative z-10 h-full w-full object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />

        {/* Availability Pill */}
        {product.availability === "Limited Drop" && (
          <span className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#C6FF3D]/30 bg-[#08090D]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C6FF3D] backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#C6FF3D]"
            />
            Limited Drop
          </span>
        )}

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={cn(
            "absolute top-3.5 right-3.5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-[border-color,background-color,color,transform] duration-200 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]",
            wishlisted
              ? "border-[#C6FF3D]/55 bg-[#C6FF3D]/15 text-[#C6FF3D]"
              : "border-white/[0.12] bg-[#08090D]/80 text-[#9297A3] hover:border-white/[0.28] hover:text-[#F5F5F5]"
          )}
        >
          <motion.span
            key={wishlisted ? "saved" : "unsaved"}
            initial={
              prefersReducedMotion ? false : { scale: wishlisted ? 0.65 : 0.85 }
            }
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 24 }}
            className="inline-flex items-center justify-center"
          >
            <Heart
              className={cn("h-4 w-4", wishlisted && "fill-[#C6FF3D]")}
              aria-hidden="true"
            />
          </motion.span>
        </button>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          {showCategory && (
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C6FF3D]">
              {product.categoryLabel}
            </span>
          )}
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-sans text-lg font-semibold leading-snug tracking-[-0.015em] text-[#F5F5F5]">
              {product.name}
            </h2>
            <span className="shrink-0 font-mono text-sm font-semibold text-[#C6FF3D]">
              {product.formattedPrice}
            </span>
          </div>
          <p className="line-clamp-2 text-sm leading-relaxed text-[#9297A3]">
            {product.description}
          </p>
        </div>

        {/* Quick View Action */}
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-[#0B0D12] px-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F5F5] transition-[border-color,background-color,color,transform] duration-250 hover:border-[#C6FF3D]/60 hover:bg-[#151822] hover:text-[#C6FF3D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111319]"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quick View</span>
        </button>
      </div>
    </article>
  );
});
