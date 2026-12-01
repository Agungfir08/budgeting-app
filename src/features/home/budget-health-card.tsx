import Link from "next/link";
import type { BudgetCategory } from "@/types/finance";
import { getBudgetStatus } from "@/lib/finance-metrics";
import { formatCompactCurrency, formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  Panel,
  PanelHeader,
  PanelSubtitle,
  PanelTitle,
} from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusPill } from "@/components/ui/badge";
import { CategoryDot } from "@/components/shared/category-dot";

export interface BudgetHealthCardProps {
  budgets: readonly BudgetCategory[];
  className?: string;
}

export function BudgetHealthCard({
  budgets,
  className,
}: BudgetHealthCardProps) {
  return (
    <Panel className={cn("flex flex-col", className)}>
      <PanelHeader className="mb-4">
        <div>
          <PanelTitle>Budget health</PanelTitle>
          <PanelSubtitle>Track your monthly budget utilization</PanelSubtitle>
        </div>
        <Link
          href="/budgets"
          className="shrink-0 pt-0.5 text-[13px] font-medium text-emerald-brand hover:underline"
        >
          See all
        </Link>
      </PanelHeader>

      {budgets.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle bg-surface-subtle/70 px-5 py-9 text-center">
          <p className="text-[14px] font-medium text-ink">
            Belum ada budget bulanan
          </p>
          <p className="mt-1 mb-3.5 max-w-[28ch] text-[12.5px] text-ink-muted">
            Buat batas pengeluaran per kategori agar keuangan tetap terkendali.
          </p>
          <Link
            href="/budgets"
            className="text-[13px] font-semibold text-emerald-brand hover:underline"
          >
            Buat budget pertama →
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {budgets.map((budget, index) => {
            const rawPct = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
            const clampedPct = Math.min(100, rawPct);
            const remaining = budget.limit - budget.spent;
            const status = getBudgetStatus(budget.spent, budget.limit);
            const tone =
              status === "over-budget"
                ? "crimson"
                : status === "near-limit"
                  ? "ochre"
                  : "emerald";

            return (
              <li
                key={budget.id}
                className="rounded-xl border border-border-subtle bg-surface-subtle/75 p-3.5 transition-colors duration-150 hover:border-border-strong"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <CategoryDot color={budget.color} />
                    <span className="truncate text-[13.5px] font-medium text-ink">
                      {budget.category}
                    </span>
                  </div>
                  <StatusPill status={status} />
                </div>

                <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
                  <span className="text-[16px] font-semibold text-ink">
                    {formatCurrency(budget.spent)}
                  </span>
                  <span className="text-[12.5px] text-ink-muted">
                    / {formatCurrency(budget.limit)}
                  </span>
                </div>

                <ProgressBar
                  value={clampedPct}
                  tone={tone}
                  height="sm"
                  delayMs={index * 90}
                  className="mt-2.5"
                  ariaLabel={`${budget.category}: ${formatCurrency(budget.spent)} of ${formatCurrency(budget.limit)}`}
                />

                <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px] text-ink-muted tabular-nums">
                  <span>{formatPercent(rawPct, 0)} of budget used</span>
                  {remaining < 0 ? (
                    <span className="font-medium text-crimson">
                      Over {formatCompactCurrency(Math.abs(remaining))}
                    </span>
                  ) : (
                    <span>{formatCompactCurrency(remaining)} left</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
