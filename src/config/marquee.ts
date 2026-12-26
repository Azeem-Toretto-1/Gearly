export interface MarqueeProductItem {
  id: string;
  label: string;
  modelPath: string;
}

export const MARQUEE_PRODUCTS: readonly MarqueeProductItem[] = [
  {
    id: "pc",
    label: "GAMING PC",
    modelPath: "/models/gaming-pc/Gaming_PC-0a07ab84-textures/Gaming_PC.glb",
  },
  {
    id: "ps5",
    label: "PS5",
    modelPath: "/models/playstation/PlayStation_5.glb",
  },
  {
    id: "keyboard",
    label: "GAMING KEYBOARD",
    modelPath:
      "/models/keyboard/HyperX_gaming_keyboard_low_poly-3b98cb43-textures/HyperX_gaming_keyboard_low_poly.glb",
  },
  {
    id: "mouse",
    label: "GAMING MOUSE",
    modelPath:
      "/models/mouse/Low_poly_-_Computer_Mouse_FREE_Download-c6f6d0cd-textures/Low_poly_-_Computer_Mouse_FREE_Download.glb",
  },
  {
    id: "xbox-ps",
    label: "XBOX PS",
    modelPath: "/models/xbox/XBOX_SERIES_X-29460c06-textures/XBOX_SERIES_X.glb",
  },
  {
    id: "xbox-controller",
    label: "XBOX CONTROLLER",
    modelPath:
      "/models/controllers/Xbox_Series_X_20th_Anniversary_Controller-2ea09d23-textures/Xbox_Series_X_20th_Anniversary_Controller.glb",
  },
] as const;
