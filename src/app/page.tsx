import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { FooterWordmark } from "@/components/layout/FooterWordmark";
import { ShowroomExperience } from "@/components/showroom/ShowroomExperience";
import { SITE_CONFIG, SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: SITE_CONFIG.title,
  description: SITE_CONFIG.description,
  alternates: {
    canonical: "/",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_CONFIG.name,
      alternateName: [
        SITE_CONFIG.alternateName,
        "GEARLY Gaming",
        "GEARLY Gaming Showroom",
      ],
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
        width: 512,
        height: 512,
      },
      slogan: SITE_CONFIG.tagline,
      sameAs: [SITE_CONFIG.githubUrl],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_CONFIG.name,
      alternateName: SITE_CONFIG.alternateName,
      description: SITE_CONFIG.description,
      inLanguage: "en-US",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
  ],
};

export default function Home() {
  return (
    <main className="min-h-screen bg-[#08090D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* Server-rendered semantic summary so search crawlers index core brand content independently of WebGL */}
      <section aria-label="About GEARLY" className="sr-only">
        <h1>GEARLY — Official 3D Gaming Showroom</h1>
        <p>
          Gear Up. Game On. Discover GEARLY, an immersive 3D gaming showroom
          featuring gaming PCs, PlayStation 5, gaming keyboards, gaming mice,
          Xbox consoles, Xbox controllers, and gaming accessories.
        </p>
        <ul>
          <li>Gaming PC — Smoked tempered glass flagship desktop rig</li>
          <li>PlayStation 5 — Next-generation 4K console showcase</li>
          <li>Gaming Keyboard — Low-latency mechanical keyboard</li>
          <li>Gaming Mouse — Ergonomic competitive optical mouse</li>
          <li>Xbox &amp; PlayStation — Iconic console heritage showcase</li>
          <li>Xbox Controller — Precision wireless gaming controller</li>
        </ul>
      </section>
      <ShowroomExperience />
      <FooterWordmark />
      <Footer />
    </main>
  );
}
