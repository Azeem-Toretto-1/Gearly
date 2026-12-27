export type ProductCategorySlug =
  | "pc"
  | "ps5"
  | "keyboards"
  | "mice"
  | "xbox-ps"
  | "xbox-controllers";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategorySlug;
  categoryLabel: string;
  price: number;
  formattedPrice: string;
  image: string;
  description: string;
  availability: "In Stock" | "Limited Drop";
}

export interface CategoryMeta {
  slug: ProductCategorySlug;
  title: string;
  eyebrow: string;
  heading: string;
  description: string;
  sectionId: string;
}

export const CATEGORIES: Record<ProductCategorySlug, CategoryMeta> = {
  pc: {
    slug: "pc",
    title: "Gaming PCs",
    eyebrow: "GEARLY COLLECTION",
    heading: "GAMING PCs",
    description:
      "Precision-tuned rigs built for high frame rates, thermal stability, and clean desk aesthetics.",
    sectionId: "pc",
  },
  ps5: {
    slug: "ps5",
    title: "PlayStation 5",
    eyebrow: "GEARLY COLLECTION",
    heading: "PLAYSTATION 5",
    description:
      "Next-generation console hardware engineered for ultra-fast load times and 4K fluid gameplay.",
    sectionId: "ps5",
  },
  keyboards: {
    slug: "keyboards",
    title: "Gaming Keyboards",
    eyebrow: "GEARLY COLLECTION",
    heading: "GAMING KEYBOARDS",
    description:
      "Tactile precision, low-latency actuation, and compact layouts built for competitive control.",
    sectionId: "keyboard",
  },
  mice: {
    slug: "mice",
    title: "Gaming Mice",
    eyebrow: "GEARLY COLLECTION",
    heading: "GAMING MICE",
    description:
      "Featherweight ergonomics and flagship optical sensors tuned for pixel-accurate tracking.",
    sectionId: "mouse",
  },
  "xbox-ps": {
    slug: "xbox-ps",
    title: "Xbox & PlayStation",
    eyebrow: "GEARLY COLLECTION",
    heading: "XBOX & PLAYSTATION",
    description:
      "Console systems and centerpiece hardware crafted for living-room and desk setups alike.",
    sectionId: "xbox-ps",
  },
  "xbox-controllers": {
    slug: "xbox-controllers",
    title: "Xbox Controllers",
    eyebrow: "GEARLY COLLECTION",
    heading: "XBOX CONTROLLERS",
    description:
      "Ergonomic grips, responsive triggers, and textured precision for marathon console and PC play.",
    sectionId: "xbox-controller",
  },
};

export const ALL_CATEGORY_SLUGS = Object.keys(
  CATEGORIES
) as ProductCategorySlug[];

export const PRODUCTS: Product[] = [
  // Gaming PCs (4 unique assets)
  {
    id: "pc-obsidian-rtx",
    slug: "obsidian-rtx-tower",
    name: "GEARLY Obsidian RTX Tower",
    category: "pc",
    categoryLabel: "Gaming PCs",
    price: 2499,
    formattedPrice: "$2,499",
    image: "/images/products/pc/pc-1.jpg",
    description:
      "Tempered-glass mid-tower workstation tuned for silent airflow, high-refresh 4K gaming, and clean cable routing.",
    availability: "In Stock",
  },
  {
    id: "pc-vortex-pro",
    slug: "vortex-pro-chassis",
    name: "GEARLY Vortex Pro Rig",
    category: "pc",
    categoryLabel: "Gaming PCs",
    price: 2899,
    formattedPrice: "$2,899",
    image: "/images/products/pc/pc-2.avif",
    description:
      "Dual-chamber liquid-cooled gaming desktop engineered for sustained boost clocks under heavy workloads.",
    availability: "In Stock",
  },
  {
    id: "pc-apex-stealth",
    slug: "apex-stealth-build",
    name: "GEARLY Apex Stealth Edition",
    category: "pc",
    categoryLabel: "Gaming PCs",
    price: 2199,
    formattedPrice: "$2,199",
    image: "/images/products/pc/pc-3.jpg",
    description:
      "Matte-black airflow chassis pairing compact acoustic dampening with tournament-grade GPU performance.",
    availability: "In Stock",
  },
  {
    id: "pc-nova-prism",
    slug: "nova-prism-desktop",
    name: "GEARLY Nova Prism Custom",
    category: "pc",
    categoryLabel: "Gaming PCs",
    price: 3199,
    formattedPrice: "$3,199",
    image: "/images/products/pc/pc-4.jpg",
    description:
      "Flagship showcase build featuring panoramic glass, addressable lighting sync, and factory-calibrated thermals.",
    availability: "Limited Drop",
  },

  // PlayStation 5 (2 unique assets)
  {
    id: "ps5-standard-edition",
    slug: "playstation-5-console",
    name: "PlayStation 5 Console",
    category: "ps5",
    categoryLabel: "PlayStation 5",
    price: 499,
    formattedPrice: "$499",
    image: "/images/products/ps5/ps5-1.avif",
    description:
      "Custom high-speed SSD architecture with ray tracing, 3D audio, and DualSense haptic immersion.",
    availability: "In Stock",
  },
  {
    id: "ps5-pro-edition",
    slug: "playstation-5-pro",
    name: "PlayStation 5 Pro",
    category: "ps5",
    categoryLabel: "PlayStation 5",
    price: 699,
    formattedPrice: "$699",
    image: "/images/products/ps5/ps5-2.jpg",
    description:
      "Enhanced GPU compute and AI-upscaled 4K fidelity built for high-framerate console sessions.",
    availability: "Limited Drop",
  },

  // Gaming Keyboards (5 unique assets)
  {
    id: "kb-alloy-65",
    slug: "alloy-65-mechanical",
    name: "GEARLY Alloy 65 Mechanical",
    category: "keyboards",
    categoryLabel: "Gaming Keyboards",
    price: 149,
    formattedPrice: "$149",
    image: "/images/products/keyboards/keyboard-1.avif",
    description:
      "Compact 65% CNC aluminum keyboard with pre-lubed linear switches and per-key RGB illumination.",
    availability: "In Stock",
  },
  {
    id: "kb-pulse-tkl",
    slug: "pulse-tkl-wireless",
    name: "GEARLY Pulse TKL Wireless",
    category: "keyboards",
    categoryLabel: "Gaming Keyboards",
    price: 179,
    formattedPrice: "$179",
    image: "/images/products/keyboards/keyboard-2.avif",
    description:
      "Tenkeyless low-latency wireless deck with PBT double-shot keycaps and multi-layer acoustic foam.",
    availability: "In Stock",
  },
  {
    id: "kb-phantom-rapid",
    slug: "phantom-rapid-trigger",
    name: "GEARLY Phantom Rapid Trigger",
    category: "keyboards",
    categoryLabel: "Gaming Keyboards",
    price: 199,
    formattedPrice: "$199",
    image: "/images/products/keyboards/keyboard-3.avif",
    description:
      "Hall-effect magnetic switches with adjustable actuation points for instant counter-strafing.",
    availability: "Limited Drop",
  },
  {
    id: "kb-carbon-pro",
    slug: "carbon-pro-fullsize",
    name: "GEARLY Carbon Pro Full-Size",
    category: "keyboards",
    categoryLabel: "Gaming Keyboards",
    price: 169,
    formattedPrice: "$169",
    image: "/images/products/keyboards/keyboard-4.avif",
    description:
      "Full-layout performance board with dedicated media roller, braided USB-C, and aircraft-grade top plate.",
    availability: "In Stock",
  },
  {
    id: "kb-hyper-compact",
    slug: "hyper-compact-rgb",
    name: "GEARLY Hyper Compact 60%",
    category: "keyboards",
    categoryLabel: "Gaming Keyboards",
    price: 129,
    formattedPrice: "$129",
    image: "/images/products/keyboards/keyboard-5.png",
    description:
      "Minimalist tournament footprint leaving maximum desk sweep for low-sensitivity mouse movement.",
    availability: "In Stock",
  },

  // Gaming Mice (5 unique assets)
  {
    id: "mouse-aero-ultralight",
    slug: "aero-ultralight-wireless",
    name: "GEARLY Aero Ultralight 49g",
    category: "mice",
    categoryLabel: "Gaming Mice",
    price: 139,
    formattedPrice: "$139",
    image: "/images/products/mice/mouse-1.avif",
    description:
      "Sub-50g symmetrical shell with 4000Hz wireless polling and crisp optical micro-switches.",
    availability: "In Stock",
  },
  {
    id: "mouse-viper-pro",
    slug: "viper-pro-esports",
    name: "GEARLY Viper Pro Esports",
    category: "mice",
    categoryLabel: "Gaming Mice",
    price: 159,
    formattedPrice: "$159",
    image: "/images/products/mice/mouse-2.avif",
    description:
      "Zero-compromise competitive shape tuned for claw and fingertip grips with virgin PTFE skates.",
    availability: "In Stock",
  },
  {
    id: "mouse-stealth-ergo",
    slug: "stealth-ergo-wireless",
    name: "GEARLY Stealth Ergo Wireless",
    category: "mice",
    categoryLabel: "Gaming Mice",
    price: 119,
    formattedPrice: "$119",
    image: "/images/products/mice/mouse-3.webp",
    description:
      "Sculpted right-handed contour offering all-day palm support and 90-hour battery endurance.",
    availability: "In Stock",
  },
  {
    id: "mouse-kinetix-8k",
    slug: "kinetix-8k-sensor",
    name: "GEARLY Kinetix 8K",
    category: "mice",
    categoryLabel: "Gaming Mice",
    price: 149,
    formattedPrice: "$149",
    image: "/images/products/mice/mouse-4.avif",
    description:
      "Flagship 30K DPI optical sensor with ultra-flexible paracord cable and zero-debounce clicks.",
    availability: "Limited Drop",
  },
  {
    id: "mouse-obsidian-mini",
    slug: "obsidian-mini-wireless",
    name: "GEARLY Obsidian Mini",
    category: "mice",
    categoryLabel: "Gaming Mice",
    price: 109,
    formattedPrice: "$109",
    image: "/images/products/mice/mouse-5.webp",
    description:
      "Agile compact mouse engineered for rapid flicks, matte sweat-resistant coating, and crisp scroll steps.",
    availability: "In Stock",
  },

  // Xbox & PlayStation (3 unique assets)
  {
    id: "xbox-series-x",
    slug: "xbox-series-x-console",
    name: "Xbox Series X",
    category: "xbox-ps",
    categoryLabel: "Xbox & PlayStation",
    price: 499,
    formattedPrice: "$499",
    image: "/images/products/xbox-ps/xbox-1.jpg",
    description:
      "12 teraflops of raw console processing power in a quiet monolith chassis built for 4K 120fps.",
    availability: "In Stock",
  },
  {
    id: "xbox-series-s",
    slug: "xbox-series-s-console",
    name: "Xbox Series S",
    category: "xbox-ps",
    categoryLabel: "Xbox & PlayStation",
    price: 299,
    formattedPrice: "$299",
    image: "/images/products/xbox-ps/xbox-2.avif",
    description:
      "Compact all-digital next-gen console delivering fast NVMe load times and Quick Resume.",
    availability: "In Stock",
  },
  {
    id: "xbox-halo-edition",
    slug: "xbox-collector-edition",
    name: "Xbox Collector Console Edition",
    category: "xbox-ps",
    categoryLabel: "Xbox & PlayStation",
    price: 549,
    formattedPrice: "$549",
    image: "/images/products/xbox-ps/xbox-3.jpg",
    description:
      "Special-edition console finish paired with matching wireless controller and 1TB high-speed storage.",
    availability: "Limited Drop",
  },

  // Xbox Controllers (5 unique assets)
  {
    id: "ctrl-carbon-black",
    slug: "xbox-wireless-carbon-black",
    name: "Xbox Wireless Controller — Carbon",
    category: "xbox-controllers",
    categoryLabel: "Xbox Controllers",
    price: 64,
    formattedPrice: "$64",
    image: "/images/products/xbox-controllers/controller-1.jpg",
    description:
      "Hybrid D-pad, textured grip surfaces on triggers and bumpers, and seamless Bluetooth + Xbox Wireless.",
    availability: "In Stock",
  },
  {
    id: "ctrl-elite-series-2",
    slug: "xbox-elite-series-2",
    name: "Xbox Elite Wireless Series 2",
    category: "xbox-controllers",
    categoryLabel: "Xbox Controllers",
    price: 179,
    formattedPrice: "$179",
    image: "/images/products/xbox-controllers/controller-2.avif",
    description:
      "Adjustable-tension thumbsticks, wrap-around rubberized grip, hair-trigger locks, and rear paddles.",
    availability: "In Stock",
  },
  {
    id: "ctrl-pulse-edition",
    slug: "xbox-pulse-edition",
    name: "Xbox Wireless — Velocity Edition",
    category: "xbox-controllers",
    categoryLabel: "Xbox Controllers",
    price: 69,
    formattedPrice: "$69",
    image: "/images/products/xbox-controllers/controller-3.jpg",
    description:
      "Vibrant custom colorway with dedicated Share button and low-latency USB-C wired or wireless play.",
    availability: "In Stock",
  },
  {
    id: "ctrl-stellar-shift",
    slug: "xbox-stellar-shift",
    name: "Xbox Wireless — Stellar Edition",
    category: "xbox-controllers",
    categoryLabel: "Xbox Controllers",
    price: 74,
    formattedPrice: "$74",
    image: "/images/products/xbox-controllers/controller-4.jpg",
    description:
      "Color-shifting shimmer finish with rubberized swirl grips and instant device switching across PC and console.",
    availability: "Limited Drop",
  },
  {
    id: "ctrl-20th-anniversary",
    slug: "xbox-20th-anniversary-controller",
    name: "Xbox 20th Anniversary Controller",
    category: "xbox-controllers",
    categoryLabel: "Xbox Controllers",
    price: 79,
    formattedPrice: "$79",
    image: "/images/products/xbox-controllers/controller-5.avif",
    description:
      "Translucent smoked casing revealing internal silver accents with signature Electric Green highlights.",
    availability: "Limited Drop",
  },
];

export function isValidCategorySlug(
  slug: string
): slug is ProductCategorySlug {
  return slug in CATEGORIES;
}

export function getCategoryMeta(slug: ProductCategorySlug): CategoryMeta {
  return CATEGORIES[slug];
}

export function getProductsByCategory(slug: ProductCategorySlug): Product[] {
  return PRODUCTS.filter((product) => product.category === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}
