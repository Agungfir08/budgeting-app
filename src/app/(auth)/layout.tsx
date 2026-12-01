import type { ReactNode } from "react";
import { AuthBrandPanel } from "@/features/auth/auth-brand-panel";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:grid lg:grid-cols-[44%_56%]">
      <AuthBrandPanel />
      <main className="flex flex-1 items-start justify-center bg-canvas px-4 py-6 md:items-center md:px-8 md:py-12">
        {children}
      </main>
    </div>
  );
}
