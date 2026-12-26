"use client";

import TextLoop from "@/components/ui/TextLoop";

/**
 * Curved hardware category marquee rendered directly below the Hero Section.
 */
export function GearMarqueeSection() {
  return (
    <section
      aria-label="Featured Gaming Hardware Categories"
      className="relative w-full overflow-hidden bg-[#08090D] py-4 sm:py-6"
    >
      <TextLoop
        text="GAMING PC ✦ PS5 ✦ GAMING KEYBOARD ✦ GAMING MOUSE ✦ XBOX PS ✦ XBOX CONTROLLER"
        shape="wave"
        speed={90}
        direction="forward"
        separator="✦"
        curviness={65}
        tilt={0}
        fontSize={38}
        fontWeight={800}
        letterSpacing={2}
        uppercase
        ribbon
        ribbonColor="#C6FF3D"
        color="#08090D"
        ribbonWidth={76}
        edgeFade={0.25}
        cross={false}
        draggable={false}
        scrollBoost={0.35}
        outline={false}
        pauseOnHover
      />
    </section>
  );
}
