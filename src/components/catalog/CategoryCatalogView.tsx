"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  ALL_CATEGORY_SLUGS,
  CATEGORIES,
  type CategoryMeta,
  type Product,
} from "@/data/products";
import { cn } from "@/lib/utils";
import { ProductCard } from "./ProductCard";
import { QuickViewModal } from "./QuickViewModal";

export interface CategoryCatalogViewProps {
  category: CategoryMeta;
  products: Product[];
}

/**
 * Reusable catalog view for GEARLY product category pages.
 */
export function CategoryCatalogView({
  category,
  products,
}: CategoryCatalogViewProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <section
      aria-label={category.title}
      className="min-h-[calc(100svh-120px)] w-full bg-[#08090D] pt-28 pb-24 sm:pt-32 sm:pb-28"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#9297A3]"
        >
          <Link
            href="/"
            className="transition-colors hover:text-[#C6FF3D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]"
          >
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-white/25" aria-hidden="true" />
          <span className="text-[#9297A3]">Products</span>
          <ChevronRight className="h-3.5 w-3.5 text-white/25" aria-hidden="true" />
          <span aria-current="page" className="text-[#C6FF3D]">
            {category.title}
          </span>
        </nav>

        {/* Category Header */}
        <header className="mb-10 flex flex-col gap-5 border-b border-white/[0.08] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col items-start gap-4">
            <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#79DCE8]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#79DCE8]"
              />
              {category.eyebrow}
            </span>

            <h1 className="font-display text-[clamp(2.25rem,4.8vw,4rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#F5F5F5]">
              {category.heading}
            </h1>

            <p className="max-w-[54ch] text-[clamp(0.95rem,1.2vw,1.1rem)] leading-relaxed text-[#9297A3]">
              {category.description}
            </p>
          </div>

          <span className="shrink-0 font-mono text-xs uppercase tracking-[0.18em] text-[#9297A3]">
            {products.length} {products.length === 1 ? "Product" : "Products"}
          </span>
        </header>

        {/* Category Switcher Pills */}
        <div
          aria-label="Product categories"
          className="mb-10 flex flex-wrap gap-2.5"
        >
          {ALL_CATEGORY_SLUGS.map((slug) => {
            const item = CATEGORIES[slug];
            const isCurrent = slug === category.slug;
            return (
              <Link
                key={slug}
                href={`/products/${slug}`}
                className={cn(
                  "inline-flex items-center rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-[border-color,background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]",
                  isCurrent
                    ? "border-[#C6FF3D]/60 bg-[#C6FF3D]/12 text-[#C6FF3D]"
                    : "border-white/[0.08] bg-[#111319] text-[#9297A3] hover:border-white/[0.22] hover:text-[#F5F5F5]"
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setSelectedProduct}
            />
          ))}
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
