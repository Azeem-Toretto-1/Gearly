"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Heart, Trash2 } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { SpecularButton } from "@/components/ui/SpecularButton";
import { StarBorderButton } from "@/components/ui/StarBorderButton";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { getProductById, type Product } from "@/data/products";

/**
 * Dedicated client wishlist view synchronized with localStorage.
 */
export function WishlistView() {
  const { wishlistIds, isHydrated, clearWishlist } = useWishlist();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const savedProducts = useMemo(() => {
    if (!isHydrated) return [];
    return wishlistIds
      .map((id) => getProductById(id))
      .filter((item): item is Product => Boolean(item));
  }, [wishlistIds, isHydrated]);

  return (
    <section
      aria-label="GEARLY Wishlist"
      className="min-h-[calc(100svh-120px)] w-full bg-[#08090D] pt-28 pb-24 sm:pt-32 sm:pb-28"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#9297A3]"
        >
          <Link
            href="/"
            className="transition-colors hover:text-[#C6FF3D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]"
          >
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-white/25" aria-hidden="true" />
          <span aria-current="page" className="text-[#C6FF3D]">
            Wishlist
          </span>
        </nav>

        {/* Header */}
        <header className="mb-12 flex flex-col gap-5 border-b border-white/[0.08] pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col items-start gap-4">
            <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#79DCE8]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#79DCE8]"
              />
              SAVED GEAR
            </span>
            <h1 className="font-display text-[clamp(2.25rem,4.8vw,4rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#F5F5F5]">
              YOUR WISHLIST
            </h1>
            <p className="max-w-[50ch] text-[clamp(0.95rem,1.2vw,1.1rem)] leading-relaxed text-[#9297A3]">
              Keep track of your favorite GEARLY hardware across categories.
              Saved locally in your browser.
            </p>
          </div>

          {isHydrated && savedProducts.length > 0 && (
            <div className="flex items-center gap-4">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#9297A3]">
                {savedProducts.length}{" "}
                {savedProducts.length === 1 ? "Item" : "Items"}
              </span>
              <button
                type="button"
                onClick={clearWishlist}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/[0.12] bg-[#111319] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#9297A3] transition-colors hover:border-rose-400/50 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            </div>
          )}
        </header>

        {/* Wishlist Grid or Empty State */}
        {!isHydrated ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                aria-hidden="true"
                className="h-[380px] rounded-2xl border border-white/[0.06] bg-[#111319]/60"
              />
            ))}
          </div>
        ) : savedProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setSelectedProduct}
                showCategory
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#111319]/60 px-6 py-20 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#C6FF3D]/30 bg-[#C6FF3D]/10 text-[#C6FF3D]">
              <Heart className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="font-sans text-2xl font-bold tracking-[-0.02em] text-[#F5F5F5] sm:text-3xl">
              Your wishlist is empty
            </h2>
            <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-[#9297A3] sm:text-base">
              Tap the heart icon on any gaming PC, console, keyboard, mouse, or
              controller to save it here for quick comparison.
            </p>
            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3.5 sm:w-auto sm:flex-row">
              <StarBorderButton href="/products/pc">
                <span>Explore Gaming PCs</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </StarBorderButton>
              <Link href="/" className="w-full sm:w-auto">
                <SpecularButton className="w-full sm:w-auto">
                  <span>Back to Showcase</span>
                </SpecularButton>
              </Link>
            </div>
          </div>
        )}
      </div>

      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
