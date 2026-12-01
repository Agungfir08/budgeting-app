import type { ReactNode } from "react";
import { getFinanceSnapshot } from "@/lib/data/finance";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const snapshot = await getFinanceSnapshot();
  const expenseCategories = snapshot.budgets.map((budget) => budget.category);

  return (
    <DashboardShell expenseCategories={expenseCategories}>
      {children}
    </DashboardShell>
  );
}
