"use client";

import type { ReactNode } from "react";
import { DashboardModalProvider } from "@/components/shared/dashboard-modal-context";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileHeader } from "@/components/layout/mobile-header";
import { MobileBottomBar } from "@/components/layout/mobile-bottom-bar";

export interface DashboardShellProps {
  expenseCategories: readonly string[];
  children: ReactNode;
}

export function DashboardShell({
  expenseCategories,
  children,
}: DashboardShellProps) {
  return (
    <DashboardModalProvider expenseCategories={expenseCategories}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-emerald-brand focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[240px_1fr]">
        <Sidebar />
        <MobileHeader />

        <main
          id="main-content"
          className="w-full max-w-[1240px] px-4 pt-5 pb-24 md:px-6 md:pt-7 lg:px-9 lg:pt-8 lg:pb-16"
        >
          {children}
        </main>

        <MobileBottomBar />
      </div>
    </DashboardModalProvider>
  );
}
