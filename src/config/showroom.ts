export const RAINBOW_SPECTRUM = [
  "#FF4D5A", // Red
  "#FF942E", // Orange
  "#FFD93D", // Yellow
  "#38E07B", // Green
  "#3B82F6", // Blue
  "#6366F1", // Indigo
  "#A855F7", // Violet
] as const;

export const SHOWROOM_COLORS = {
  obsidian: "#08090D",
  charcoal: "#111319",
  surface: "#191C24",
  white: "#F5F5F5",
  coolWhite: "#F5F5F5",
  muted: "#9297A3",
} as const;

export const SHOWROOM_ASSETS = {
  entranceDoor:
    "/models/entrance/Double_glass_door_with_pull_handles_optimized.glb",
  pc: "/models/gaming-pc/Gaming_PC-0a07ab84-textures/Gaming_PC_optimized.glb",
  ps5: "/models/playstation/PlayStation_5_optimized.glb",
  keyboards:
    "/models/keyboard/HyperX_gaming_keyboard_low_poly-3b98cb43-textures/HyperX_gaming_keyboard_low_poly_optimized.glb",
  mice: "/models/mouse/Low_poly_-_Computer_Mouse_FREE_Download-c6f6d0cd-textures/Low_poly_-_Computer_Mouse_FREE_Download_optimized.glb",
  "xbox-ps": "/models/xbox/Xbox_OG-d49f1375-textures/Xbox_OG_optimized.glb",
  "xbox-controllers":
    "/models/controllers/Xbox_Series_X_20th_Anniversary_Controller-2ea09d23-textures/Xbox_Series_X_20th_Anniversary_Controller_optimized.glb",
} as const;

export const SHOWROOM_PROP_ASSETS = {
  receptionDesk: "/models/showroom-props/reception-desk.glb",
  officeChair: "/models/showroom-props/office-chair.glb",
  deskMonitor: "/models/showroom-props/desk-monitor.glb",
  deskKeyboard: "/models/showroom-props/desk-keyboard.glb",
  deskMouse: "/models/showroom-props/desk-mouse.glb",
  deskPhone: "/models/showroom-props/desk-phone.glb",
  tissueBox: "/models/showroom-props/tissue-box.glb",
  calendar: "/models/showroom-props/calendar.glb",
  bins: "/models/showroom-props/bins.glb",
  coffeeTable: "/models/showroom-props/coffee-table.glb",
  tableLaptop: "/models/showroom-props/table-laptop.glb",
  loungeCouch: "/models/showroom-props/lounge-couch.glb",
  rugRect: "/models/showroom-props/rug-rect.glb",
  rugRound: "/models/showroom-props/rug-round.glb",
  ceilingLight: "/models/showroom-props/ceiling-light.glb",
  lightFloor: "/models/showroom-props/light-floor.glb",
  lightIcosahedron: "/models/showroom-props/light-icosahedron.glb",
  plantTall: "/models/showroom-props/plant-tall.glb",
  plantLow: "/models/showroom-props/plant-low.glb",
  wallArt01: "/models/showroom-props/wall-art-01.glb",
  wallArt02: "/models/showroom-props/wall-art-02.glb",
  wallArt03: "/models/showroom-props/wall-art-03.glb",
  wallArt04: "/models/showroom-props/wall-art-04.glb",
  wallArt05: "/models/showroom-props/wall-art-05.glb",
  wallArt06: "/models/showroom-props/wall-art-06.glb",
  wallArt06a: "/models/showroom-props/wall-art-06a.glb",
} as const;

export type ShowroomPlatformId =
  | "pc"
  | "ps5"
  | "keyboards"
  | "mice"
  | "xbox-ps"
  | "xbox-controllers";

export interface ShowroomProductFeature {
  title: string;
  description: string;
  /** Local 3D point on the platform/model where the connector dot attaches */
  anchorOffset: [number, number, number];
  /** Local 3D point where the floating callout label sits */
  labelOffset: [number, number, number];
  /** Camera orbit angle (radians, 0 = straight in front +Z of model, +/- sweeps sideways) */
  orbitAngle: number;
}

export interface ShowroomPlatformConfig {
  id: ShowroomPlatformId;
  eyebrow: string;
  title: string;
  description: string;
  specs: string[];
  modelPath: string;
  position: [number, number, number];
  modelScale: number;
  modelYOffset: number;
  initialYaw: number;
  orbitRadius: number;
  orbitHeight: number;
  overlaySide: "left" | "right";
  accentColor: string;
  features: [
    ShowroomProductFeature,
    ShowroomProductFeature,
    ShowroomProductFeature,
  ];
}

export const SHOWROOM_LAYOUT = {
  corridorWidth: 12.6,
  corridorHeight: 5.6,
  entranceZ: 0,
  wordmarkWallZ: -92,
  floorLength: 120,
  floorCenterZ: -40,
  ribCount: 12,
  ribStartZ: -4.5,
  ribSpacingZ: 7.4,
} as const;

export const SHOWROOM_PLATFORMS: ShowroomPlatformConfig[] = [
  {
    id: "pc",
    eyebrow: "STATION 01 // FLAGSHIP RIG",
    title: "GAMING PC",
    description:
      "Precision-engineered desktop performance housed in smoked tempered glass.",
    specs: [
      "Tempered Glass Chassis",
      "High-Airflow Architecture",
      "Silent Acoustic Profile",
    ],
    modelPath: SHOWROOM_ASSETS.pc,
    position: [3.15, 0, -16],
    modelScale: 1.38,
    modelYOffset: 0.92,
    initialYaw: -0.45,
    orbitRadius: 3.9,
    orbitHeight: 1.86,
    overlaySide: "left",
    accentColor: SHOWROOM_COLORS.white,
    features: [
      {
        title: "Smoked Tempered Glass",
        description: "Full-view tinted side panel showcasing internal hardware.",
        anchorOffset: [-0.25, 1.55, 0.25],
        labelOffset: [-1.15, 2.05, 0.55],
        orbitAngle: -0.58,
      },
      {
        title: "High-Airflow Intake",
        description: "Precision front mesh engineered for sustained cooling.",
        anchorOffset: [0.18, 1.4, 0.52],
        labelOffset: [0.95, 1.95, 0.78],
        orbitAngle: -0.18,
      },
      {
        title: "Acoustic Chamber",
        description: "Vibration-damped chassis keeps fan acoustics whisper-quiet.",
        anchorOffset: [0.22, 1.85, -0.15],
        labelOffset: [-0.95, 2.25, 0.15],
        orbitAngle: 0.22,
      },
    ],
  },
  {
    id: "ps5",
    eyebrow: "STATION 02 // NEXT-GEN CONSOLE",
    title: "PLAYSTATION 5",
    description:
      "Ultra-fast SSD architecture engineered for 4K fluid gameplay and haptic immersion.",
    specs: ["Custom RDNA GPU", "Ultra-High-Speed NVMe", "4K 120Hz Output"],
    modelPath: SHOWROOM_ASSETS.ps5,
    position: [-3.15, 0, -28],
    modelScale: 1.28,
    modelYOffset: 0.94,
    initialYaw: 0.48,
    orbitRadius: 3.8,
    orbitHeight: 1.82,
    overlaySide: "right",
    accentColor: SHOWROOM_COLORS.white,
    features: [
      {
        title: "Sculpted Dual-Tone Shells",
        description: "Aerodynamic side plates channel cool air across the core.",
        anchorOffset: [0.18, 1.72, 0.12],
        labelOffset: [1.05, 2.15, 0.35],
        orbitAngle: 0.56,
      },
      {
        title: "Ambient Light Blade",
        description: "Integrated status illumination framing the matte core.",
        anchorOffset: [0.02, 1.52, 0.26],
        labelOffset: [-0.95, 1.92, 0.58],
        orbitAngle: 0.18,
      },
      {
        title: "Ultra-Fast SSD Core",
        description: "Near-instant scene streaming for seamless world transitions.",
        anchorOffset: [-0.15, 1.18, 0.18],
        labelOffset: [0.95, 1.48, 0.48],
        orbitAngle: -0.22,
      },
    ],
  },
  {
    id: "keyboards",
    eyebrow: "STATION 03 // TACTILE CONTROL",
    title: "GAMING KEYBOARD",
    description:
      "Low-latency mechanical precision built for crisp actuation and tournament speed.",
    specs: [
      "Compact Tournament Layout",
      "Anti-Ghosting Matrix",
      "Per-Key Illumination",
    ],
    modelPath: SHOWROOM_ASSETS.keyboards,
    position: [3.05, 0, -40],
    modelScale: 1.42,
    modelYOffset: 0.96,
    initialYaw: -0.35,
    orbitRadius: 3.6,
    orbitHeight: 2.06,
    overlaySide: "left",
    accentColor: SHOWROOM_COLORS.white,
    features: [
      {
        title: "Precision Keycap Matrix",
        description: "Sculpted profile with crisp anti-ghosting registration.",
        anchorOffset: [-0.28, 1.14, 0.15],
        labelOffset: [-1.1, 1.78, 0.45],
        orbitAngle: -0.52,
      },
      {
        title: "Per-Key RGB Underglow",
        description: "Diffused illumination tuned for zero-glare night sessions.",
        anchorOffset: [0.08, 1.1, 0.24],
        labelOffset: [0.95, 1.68, 0.55],
        orbitAngle: -0.14,
      },
      {
        title: "Compact Desk Footprint",
        description: "Maximizes mouse sweep without sacrificing essential keys.",
        anchorOffset: [0.36, 1.08, -0.05],
        labelOffset: [-0.95, 1.58, 0.25],
        orbitAngle: 0.24,
      },
    ],
  },
  {
    id: "mice",
    eyebrow: "STATION 04 // PIXEL TRACKING",
    title: "GAMING MOUSE",
    description:
      "Featherweight balance and high-precision optical tracking tuned for competitive play.",
    specs: [
      "Ergonomic Low-Mass Shell",
      "Zero-Debounce Switches",
      "Precision Optical Sensor",
    ],
    modelPath: SHOWROOM_ASSETS.mice,
    position: [-3.05, 0, -52],
    modelScale: 1.32,
    modelYOffset: 0.96,
    initialYaw: 0.5,
    orbitRadius: 3.5,
    orbitHeight: 1.76,
    overlaySide: "right",
    accentColor: SHOWROOM_COLORS.white,
    features: [
      {
        title: "Crisp Tactile Switches",
        description: "Zero-debounce micro-switches built for rapid actuation.",
        anchorOffset: [0.12, 1.24, 0.26],
        labelOffset: [0.98, 1.74, 0.52],
        orbitAngle: 0.54,
      },
      {
        title: "Stepped Scroll Wheel",
        description: "High-grip encoder with defined notches for weapon swaps.",
        anchorOffset: [0.02, 1.3, 0.34],
        labelOffset: [-0.92, 1.82, 0.56],
        orbitAngle: 0.16,
      },
      {
        title: "Ergonomic Palm Contour",
        description: "Balanced weight distribution reduces wrist fatigue.",
        anchorOffset: [-0.14, 1.26, -0.1],
        labelOffset: [0.96, 1.66, 0.18],
        orbitAngle: -0.24,
      },
    ],
  },
  {
    id: "xbox-ps",
    eyebrow: "STATION 05 // CONSOLE HERITAGE",
    title: "XBOX & PLAYSTATION",
    description:
      "Iconic living-room and desk console hardware designed for uninterrupted sessions.",
    specs: [
      "Unified Console Ecosystem",
      "Low-Acoustic Cooling",
      "Signature Matte Chassis",
    ],
    modelPath: SHOWROOM_ASSETS["xbox-ps"],
    position: [3.15, 0, -64],
    modelScale: 1.32,
    modelYOffset: 0.92,
    initialYaw: -0.42,
    orbitRadius: 3.8,
    orbitHeight: 1.82,
    overlaySide: "left",
    accentColor: SHOWROOM_COLORS.white,
    features: [
      {
        title: "Signature Front Emblem",
        description: "Iconic sculpted top shell with emerald accent badge.",
        anchorOffset: [-0.12, 1.38, 0.18],
        labelOffset: [-1.05, 1.94, 0.48],
        orbitAngle: -0.54,
      },
      {
        title: "Four-Port Front Array",
        description: "Instant local multiplayer access right from the front deck.",
        anchorOffset: [0.16, 1.12, 0.42],
        labelOffset: [0.95, 1.58, 0.7],
        orbitAngle: -0.16,
      },
      {
        title: "Reinforced Thermal Venting",
        description: "Side-channeled airflow built for marathon console play.",
        anchorOffset: [0.32, 1.25, -0.08],
        labelOffset: [-0.96, 1.75, 0.2],
        orbitAngle: 0.24,
      },
    ],
  },
  {
    id: "xbox-controllers",
    eyebrow: "STATION 06 // PRECISION INPUT",
    title: "XBOX CONTROLLER",
    description:
      "Sculpted grip geometry and responsive triggers crafted for marathon precision.",
    specs: [
      "Textured Trigger Grip",
      "Hybrid D-Pad",
      "Dual Wireless + USB-C",
    ],
    modelPath: SHOWROOM_ASSETS["xbox-controllers"],
    position: [-3.05, 0, -76],
    modelScale: 1.38,
    modelYOffset: 0.98,
    initialYaw: 0.42,
    orbitRadius: 3.5,
    orbitHeight: 1.8,
    overlaySide: "right",
    accentColor: SHOWROOM_COLORS.white,
    features: [
      {
        title: "Smoked Translucent Shell",
        description: "20th Anniversary casing revealing internal silver structure.",
        anchorOffset: [0.05, 1.36, 0.12],
        labelOffset: [0.98, 1.92, 0.42],
        orbitAngle: 0.54,
      },
      {
        title: "Hybrid Metallic D-Pad",
        description: "Crisp multi-directional input for fighting and menu control.",
        anchorOffset: [-0.14, 1.28, 0.24],
        labelOffset: [-0.96, 1.82, 0.52],
        orbitAngle: 0.16,
      },
      {
        title: "Textured Impulse Triggers",
        description: "Micro-textured bumpers and triggers for locked-in grip.",
        anchorOffset: [0.28, 1.2, -0.06],
        labelOffset: [0.95, 1.62, 0.24],
        orbitAngle: -0.22,
      },
    ],
  },
];
