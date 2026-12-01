export type NavIconKey = "home" | "activity" | "budgets";

export interface NavItemConfig {
  href: string;
  label: string;
  icon: NavIconKey;
}

export const PRIMARY_NAV_ITEMS: readonly NavItemConfig[] = [
  { href: "/home", label: "Home", icon: "home" },
  { href: "/activity", label: "Activity", icon: "activity" },
  { href: "/budgets", label: "Budgets", icon: "budgets" },
] as const;
