import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { getFinanceSnapshot } from "@/lib/data/finance";
import { buildBudgetColorMap } from "@/lib/finance-metrics";
import { PageHeader } from "@/components/layout/page-header";
import { AddTransactionTrigger } from "@/components/shared/modal-triggers";
import { DataErrorBanner } from "@/components/shared/data-error-banner";
import { ActivityView } from "@/features/activity/activity-view";

export const metadata: Metadata = {
  title: "Activity — Brim",
};

export default async function ActivityPage() {
  await auth.protect();

  const snapshot = await getFinanceSnapshot();
  const budgetColors = Object.fromEntries(
    buildBudgetColorMap(snapshot.budgets).entries()
  );

  return (
    <section aria-labelledby="activity-page-title">
      <PageHeader
        title="Activity"
        titleId="activity-page-title"
        subtitle="Record and review all income and expenses"
        action={<AddTransactionTrigger />}
      />

      {snapshot.error ? <DataErrorBanner message={snapshot.error} /> : null}

      <ActivityView
        transactions={snapshot.transactions}
        budgetColors={budgetColors}
      />
    </section>
  );
}
