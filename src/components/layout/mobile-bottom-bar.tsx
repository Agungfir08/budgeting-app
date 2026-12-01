"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV_ITEMS } from "@/constants/navigation";
import { cn } from "@/lib/cn";
import { NavIcon } from "@/components/layout/nav-icon";

export function MobileBottomBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-1.5 border-t border-border-subtle bg-surface px-3 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] lg:hidden"
    >
      {PRIMARY_NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[12px] transition-colors duration-150",
              isActive
                ? "bg-emerald-soft font-semibold text-emerald-brand"
                : "font-medium text-ink-muted hover:text-ink"
            )}
          >
            <NavIcon name={item.icon} className="h-[18px] w-[18px]" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
