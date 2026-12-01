"use client";

import { useState } from "react";
import Link from "next/link";
import { useClerk } from "@clerk/nextjs";
import { LogOut } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";

export function MobileHeader() {
  const { signOut } = useClerk();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut({ redirectUrl: "/login" });
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-subtle bg-surface px-4 md:px-6 lg:hidden">
      <Link href="/home" aria-label="Brim home">
        <BrandMark size="sm" />
      </Link>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
        aria-label="Sign out"
        title="Sign out"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-ink-muted transition-colors duration-150 hover:border-crimson/20 hover:bg-crimson-soft hover:text-crimson disabled:opacity-50 cursor-pointer"
      >
        <LogOut aria-hidden="true" className="h-[18px] w-[18px]" />
      </button>
    </header>
  );
}
