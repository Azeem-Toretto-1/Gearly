import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryCatalogView } from "@/components/catalog/CategoryCatalogView";
import { Footer } from "@/components/layout/Footer";
import {
  ALL_CATEGORY_SLUGS,
  getCategoryMeta,
  getProductsByCategory,
  isValidCategorySlug,
} from "@/data/products";

export function generateStaticParams() {
  return ALL_CATEGORY_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  if (!isValidCategorySlug(category)) {
    return { title: "Category Not Found" };
  }

  const meta = getCategoryMeta(category);
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `/products/${meta.slug}`,
    },
    openGraph: {
      title: `${meta.title} | GEARLY`,
      description: meta.description,
      url: `/products/${meta.slug}`,
    },
  };
}

export default async function ProductCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!isValidCategorySlug(category)) {
    notFound();
  }

  const meta = getCategoryMeta(category);
  const products = getProductsByCategory(category);

  return (
    <main className="min-h-screen bg-[#08090D]">
      <CategoryCatalogView category={meta} products={products} />
      <Footer />
    </main>
  );
}
