export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "pc", label: "PC", href: "#pc" },
  { id: "ps5", label: "PS5", href: "#ps5" },
  { id: "keyboard", label: "KEYBOARD", href: "#keyboard" },
  { id: "mouse", label: "MOUSE", href: "#mouse" },
  { id: "xbox-ps", label: "XBOX PS", href: "#xbox-ps" },
  { id: "xbox-controller", label: "XBOX CONTROLLER", href: "#xbox-controller" },
] as const;
