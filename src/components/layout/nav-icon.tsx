import { CreditCard, Home, List } from "lucide-react";
import type { NavIconKey } from "@/constants/navigation";

export interface NavIconProps {
  name: NavIconKey;
  className?: string;
}

export function NavIcon({ name, className }: NavIconProps) {
  switch (name) {
    case "home":
      return <Home aria-hidden="true" className={className} />;
    case "activity":
      return <List aria-hidden="true" className={className} />;
    case "budgets":
      return <CreditCard aria-hidden="true" className={className} />;
  }
}
