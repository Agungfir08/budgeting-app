"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { LogOut } from "lucide-react";
import { PRIMARY_NAV_ITEMS } from "@/constants/navigation";
import { cn } from "@/lib/cn";
import { BrandMark } from "@/components/layout/brand-mark";
import { NavIcon } from "@/components/layout/nav-icon";

function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return "U";
}

export function Sidebar() {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.primaryEmailAddress?.emailAddress ||
    (isLoaded ? "Account" : "");
  const initials = displayName ? getUserInitials(displayName) : "";

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut({ redirectUrl: "/login" });
  };

  return (
    <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:w-[240px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-border-subtle bg-surface px-[18px] py-7">
      <div>
        <div className="px-2.5 pb-7">
          <Link href="/home" aria-label="Brim home">
            <BrandMark />
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="flex flex-col gap-1">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition-colors duration-150",
                  isActive
                    ? "bg-emerald-soft font-semibold text-emerald-brand"
                    : "font-medium text-ink-muted hover:bg-canvas hover:text-ink"
                )}
              >
                <NavIcon
                  name={item.icon}
                  className="h-[17px] w-[17px] shrink-0"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center justify-between gap-2.5 border-t border-border-subtle pt-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            aria-hidden="true"
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-emerald-soft text-[12px] font-semibold text-emerald-brand"
          >
            {initials}
          </div>
          <span className="truncate text-[14px] font-semibold text-ink">
            {displayName}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          aria-label="Sign out"
          title="Sign out"
          className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-transparent text-ink-muted transition-colors duration-150 hover:border-crimson/20 hover:bg-crimson-soft hover:text-crimson disabled:opacity-50 cursor-pointer"
        >
          <LogOut aria-hidden="true" className="h-[17px] w-[17px]" />
        </button>
      </div>
    </aside>
  );
}
