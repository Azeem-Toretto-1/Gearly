import { GearMarqueeSection } from "@/components/sections/GearMarqueeSection";
import { HeroSection } from "@/components/sections/HeroSection";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#08090D]">
      <HeroSection />
      <GearMarqueeSection />
    </main>
  );
}
