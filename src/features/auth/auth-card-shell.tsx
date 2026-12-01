import type { ReactNode } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";

const AUTH_TABS = [
  { value: "login", label: "Sign in", href: "/login" },
  { value: "register", label: "Register", href: "/register" },
] as const;

export interface AuthCardShellProps {
  mode: "login" | "register";
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthCardShell({
  mode,
  title,
  description,
  children,
  footer,
}: AuthCardShellProps) {
  return (
    <div className="w-full max-w-[420px] rounded-2xl border border-border-subtle bg-surface p-5 shadow-[0_1px_3px_rgba(20,35,31,0.04)] sm:p-8">
      <SegmentedControl
        options={AUTH_TABS}
        value={mode}
        ariaLabel="Authentication mode"
        className="mb-6 sm:mb-7"
      />

      <h2 className="mb-1.5 font-serif text-[28px] font-normal leading-tight tracking-[-0.015em] text-ink sm:text-[30px]">
        {title}
      </h2>
      <p className="mb-6 text-[14px] text-ink-muted">{description}</p>

      {children}

      <div className="mt-4 text-center text-[13px] text-ink-muted">
        {footer}
      </div>
    </div>
  );
}
