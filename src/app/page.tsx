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
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
        width: 512,
        height: 512,
      },
      slogan: SITE_CONFIG.tagline,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_CONFIG.name,
      description: SITE_CONFIG.description,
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
      <ShowroomExperience />
      <FooterWordmark />
      <Footer />
    </main>
  );
}
