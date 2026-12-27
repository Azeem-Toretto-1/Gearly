import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { WishlistView } from "@/components/wishlist/WishlistView";

export const metadata: Metadata = {
  title: "Wishlist",
  description:
    "View and manage your saved GEARLY gaming PCs, consoles, keyboards, mice, and controllers.",
  alternates: {
    canonical: "/wishlist",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function WishlistPage() {
  return (
    <main className="min-h-screen bg-[#08090D]">
      <WishlistView />
      <Footer />
    </main>
  );
}
