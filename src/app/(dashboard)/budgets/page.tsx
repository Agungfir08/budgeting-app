import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { getFinanceSnapshot } from "@/lib/data/finance";
import {
  enrichBudgetsWithSpent,
  getBudgetOverviewSummary,
} from "@/lib/finance-metrics";
import { formatMonthYear, getCurrentYearMonth } from "@/lib/format";
import { PageHeader } from "@/components/layout/page-header";
import { CreateBudgetTrigger } from "@/components/shared/modal-triggers";
import { DataErrorBanner } from "@/components/shared/data-error-banner";
import { BudgetOverviewCard } from "@/features/budgets/budget-overview-card";
import { BudgetsGrid } from "@/features/budgets/budgets-grid";

export const metadata: Metadata = {
  title: "Budgets — Brim",
};

export default async function BudgetsPage() {
  await auth.protect();

  const snapshot = await getFinanceSnapshot();
  const currentMonth = getCurrentYearMonth();
  const budgetsWithSpent = enrichBudgetsWithSpent(
    snapshot.budgets,
    snapshot.transactions,
    currentMonth
  );
  const overview = getBudgetOverviewSummary(budgetsWithSpent);

  return (
    <section aria-labelledby="budgets-page-title">
      <PageHeader
        title="Budgets"
        titleId="budgets-page-title"
        subtitle={`Set monthly spending limits for ${formatMonthYear(currentMonth)}`}
        action={<CreateBudgetTrigger />}
      />

      {snapshot.error ? <DataErrorBanner message={snapshot.error} /> : null}

      <BudgetOverviewCard
        totalBudgeted={overview.totalBudgeted}
        totalSpent={overview.totalSpent}
        remaining={overview.remaining}
        utilizationPct={overview.utilizationPct}
        categoryCount={budgetsWithSpent.length}
      />

      <BudgetsGrid budgets={budgetsWithSpent} />
    </section>
  );
}
