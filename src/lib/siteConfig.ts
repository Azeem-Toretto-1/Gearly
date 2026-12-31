const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const isPlaceholderUrl =
  !envSiteUrl || envSiteUrl.includes("YOUR-NETLIFY-SITE-NAME");

const rawSiteUrl =
  (!isPlaceholderUrl ? envSiteUrl : "") ||
  process.env.URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
    : "") ||
  (process.env.NODE_ENV === "production"
    ? "https://gearlyofficial.vercel.app"
    : "");

export const IS_SITE_URL_CONFIGURED = Boolean(rawSiteUrl);

/**
 * Centralized deployment origin for metadataBase, canonical URLs, sitemap.xml,
 * robots.txt, and JSON-LD. Set NEXT_PUBLIC_SITE_URL in your deployment
 * environment to override the default production domain.
 */
export const SITE_URL = (rawSiteUrl || "https://gearlyofficial.vercel.app").replace(
  /\/+$/,
  ""
);

export const SITE_CONFIG = {
  name: "GEARLY",
  alternateName: "GEARLY Official",
  tagline: "Gear Up. Game On.",
  title: "GEARLY | Official Gaming Showroom — Gear Up. Game On.",
  description:
    "Discover GEARLY, an immersive 3D gaming showroom featuring gaming PCs, PlayStation, Xbox, keyboards, mice and gaming accessories. Explore gaming gear in a whole new way.",
  keywords: [
    "GEARLY",
    "GEARLY Official",
    "GEARLY Gaming",
    "GEARLY Gaming Showroom",
    "3D gaming showroom",
    "gaming PCs",
    "PlayStation",
    "Xbox",
    "gaming keyboards",
    "gaming mice",
    "gaming accessories",
  ],
  githubUrl: "https://github.com/Azeem-Toretto-1/Gearly",
  ogImage: {
    url: "/og-image.png",
    width: 1200,
    height: 630,
    type: "image/png",
    alt: "GEARLY | Official Gaming Showroom — Gear Up. Game On.",
  },
} as const;
