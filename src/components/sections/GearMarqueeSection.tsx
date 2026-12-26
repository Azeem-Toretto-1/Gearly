"use client";

import { useEffect, useMemo, useState } from "react";
import TextLoop from "@/components/ui/TextLoop";
import { MARQUEE_PRODUCTS } from "@/config/marquee";
import { renderAllModelSnapshots } from "@/lib/renderModelSnapshots";

/**
 * Curved hardware category marquee rendered directly below the Hero Section,
 * pairing each product name with its corresponding 3D model visual.
 */
export function GearMarqueeSection() {
  const [snapshots, setSnapshots] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const paths = MARQUEE_PRODUCTS.map((p) => p.modelPath);

    renderAllModelSnapshots(paths).then((rendered) => {
      if (active) setSnapshots(rendered);
    });

    return () => {
      active = false;
    };
  }, []);

  const items = useMemo(
    () =>
      MARQUEE_PRODUCTS.map((product) => ({
        label: product.label,
        iconSrc: snapshots[product.modelPath],
      })),
    [snapshots]
  );

  return (
    <section
      aria-label="Featured Gaming Hardware Categories"
      className="relative w-full overflow-hidden bg-[#08090D] py-4 sm:py-6"
    >
      <TextLoop
        items={items}
        iconSize={54}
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
