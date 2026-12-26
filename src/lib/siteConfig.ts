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
    ? "https://gearlyofficial.netlify.app"
    : "");

export const IS_SITE_URL_CONFIGURED = Boolean(rawSiteUrl);

/**
 * Centralized deployment origin for metadataBase, canonical URLs, sitemap.xml,
 * robots.txt, and JSON-LD. Set NEXT_PUBLIC_SITE_URL in your deployment
 * environment before going live.
 */
export const SITE_URL = (rawSiteUrl || "http://localhost:3000").replace(
  /\/+$/,
  ""
);

export const SITE_CONFIG = {
  name: "GEARLY",
  tagline: "Gear Up. Game On.",
  title: "GEARLY | Premium Gaming PCs & Accessories",
  description:
    "Explore GEARLY for precision-engineered gaming PCs, PlayStation 5 and Xbox consoles, mechanical keyboards, gaming mice, and controllers in an interactive 3D showcase.",
  keywords: [
    "GEARLY",
    "gaming PCs",
    "gaming accessories",
    "custom gaming PC",
    "mechanical gaming keyboard",
    "gaming mouse",
    "PlayStation 5",
    "Xbox controller",
    "3D gaming hardware",
  ],
  ogImage: {
    url: "/og-image.png",
    width: 1200,
    height: 630,
    type: "image/png",
    alt: "GEARLY — Precision 3D Gaming PCs & Accessories",
  },
} as const;
