import { Footer } from "@/components/layout/Footer";
import { FooterWordmark } from "@/components/layout/FooterWordmark";
import { HomeShowcase } from "@/components/sections/HomeShowcase";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#08090D]">
      <HomeShowcase />
      <FooterWordmark />
      <Footer />
    </main>
  );
}
