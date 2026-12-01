import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { getFinanceSnapshot } from "@/lib/data/finance";
import {
  buildBudgetColorMap,
  enrichBudgetsWithSpent,
  getFinancialSummary,
  getSpendingByCategory,
  getWeeklyCashflow,
} from "@/lib/finance-metrics";
import { formatMonthYear, getCurrentYearMonth } from "@/lib/format";
import { PageHeader } from "@/components/layout/page-header";
import { AddTransactionTrigger } from "@/components/shared/modal-triggers";
import { DataErrorBanner } from "@/components/shared/data-error-banner";
import { FinancialSummaryBand } from "@/features/home/financial-summary-band";
import { WeeklyCashflowCard } from "@/features/home/weekly-cashflow-card";
import { SpendingByCategoryCard } from "@/features/home/spending-by-category-card";
import { RecentActivityCard } from "@/features/home/recent-activity-card";
import { BudgetHealthCard } from "@/features/home/budget-health-card";

export const metadata: Metadata = {
  title: "Financial overview — Brim",
};

export default async function HomePage() {
  await auth.protect();

  const snapshot = await getFinanceSnapshot();
  const currentMonth = getCurrentYearMonth();
  const periodLabel = `Ringkasan keuangan ${formatMonthYear(currentMonth)}`;

  const summary = getFinancialSummary(snapshot.transactions, currentMonth);
  const weeklyCashflow = getWeeklyCashflow(snapshot.transactions, currentMonth);
  const recentTransactions = snapshot.transactions.slice(0, 5);
  const budgetsWithSpent = enrichBudgetsWithSpent(
    snapshot.budgets,
    snapshot.transactions,
    currentMonth
  );
  const topBudgets = budgetsWithSpent.slice(0, 3);
  const budgetColorMap = buildBudgetColorMap(snapshot.budgets);
  const spendingByCategory = getSpendingByCategory(
    snapshot.transactions,
    currentMonth,
    budgetColorMap
  );

  return (
    <section aria-labelledby="home-page-title">
      <PageHeader
        title="Financial overview"
        titleId="home-page-title"
        subtitle={periodLabel}
        action={<AddTransactionTrigger />}
      />

      {snapshot.error ? <DataErrorBanner message={snapshot.error} /> : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <FinancialSummaryBand
          netBalance={summary.netBalance}
          totalIncome={summary.totalIncome}
          incomeCount={summary.incomeCount}
          totalExpenses={summary.totalExpenses}
          expenseCount={summary.expenseCount}
          savingsRate={summary.savingsRate}
          spendingPct={summary.spendingPct}
          className="lg:col-span-7"
        />

        <BudgetHealthCard
          budgets={topBudgets}
          className="lg:col-span-5"
        />

        <WeeklyCashflowCard
          data={weeklyCashflow}
          className="lg:col-span-7"
        />

        <SpendingByCategoryCard
          items={spendingByCategory}
          className="lg:col-span-5"
        />

        <RecentActivityCard
          transactions={recentTransactions}
          budgetColorMap={budgetColorMap}
          className="lg:col-span-12"
        />
      </div>
    </section>
  );
}
