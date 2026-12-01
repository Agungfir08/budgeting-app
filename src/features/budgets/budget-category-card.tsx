"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import type { BudgetCategory } from "@/types/finance";
import { getBudgetStatus } from "@/lib/finance-metrics";
import { formatCurrency, formatPercent } from "@/lib/format";
import { CategoryDot } from "@/components/shared/category-dot";
import { StatusPill } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useDashboardModals } from "@/components/shared/dashboard-modal-context";

export interface BudgetCategoryCardProps {
  budget: BudgetCategory;
  index?: number;
  onRequestDelete: (budget: BudgetCategory) => void;
}

export function BudgetCategoryCard({
  budget,
  index = 0,
  onRequestDelete,
}: BudgetCategoryCardProps) {
  const { openTransactionModal, openBudgetModal } = useDashboardModals();

  const remaining = budget.limit - budget.spent;
  const rawPct = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0;
  const clampedPct = Math.min(100, rawPct);
  const status = getBudgetStatus(budget.spent, budget.limit);
  const isOver = status === "over-budget";
  const tone =
    status === "over-budget"
      ? "crimson"
      : status === "near-limit"
        ? "ochre"
        : "emerald";

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-[0_1px_2px_rgba(20,35,31,0.04),0_4px_12px_rgba(20,35,31,0.02)] transition-colors duration-150 hover:border-border-strong sm:p-6">
      <div className="space-y-4">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CategoryDot color={budget.color} className="h-3 w-3" />
            <h2 className="truncate text-[15.5px] font-semibold text-ink sm:text-[16px]">
              {budget.category}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <StatusPill status={status} />
            <button
              type="button"
              onClick={() => openBudgetModal(budget)}
              aria-label={`Edit ${budget.category} budget`}
              title="Edit budget"
              className="ml-0.5 inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-faint transition-colors duration-150 hover:bg-emerald-soft hover:text-emerald-brand cursor-pointer"
            >
              <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onRequestDelete(budget)}
              aria-label={`Delete ${budget.category} budget`}
              title="Delete budget"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-faint transition-colors duration-150 hover:bg-crimson-soft hover:text-crimson cursor-pointer"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Spent vs Limit + Utilization */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-serif text-[25px] font-normal leading-none text-ink tabular-nums sm:text-[28px]">
                {formatCurrency(budget.spent)}
              </span>
              <span className="text-[13.5px] text-ink-muted tabular-nums">
                of {formatCurrency(budget.limit)}
              </span>
            </div>
            <span className="text-[12.5px] font-semibold text-ink-muted tabular-nums">
              {formatPercent(rawPct, 0)}
            </span>
          </div>

          <ProgressBar
            value={clampedPct}
            tone={tone}
            delayMs={index * 80}
            className="mt-3"
            ariaLabel={`${budget.category} budget usage: ${formatPercent(rawPct, 0)}`}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-3.5 text-[13px] text-ink-muted">
        {isOver ? (
          <span className="font-medium text-crimson tabular-nums">
            Exceeded by {formatCurrency(Math.abs(remaining))}
          </span>
        ) : (
          <span className="tabular-nums">
            <strong className="font-semibold text-ink">
              {formatCurrency(remaining)}
            </strong>{" "}
            left
          </span>
        )}

        <button
          type="button"
          onClick={() =>
            openTransactionModal({ preselectedCategory: budget.category })
          }
          className="inline-flex items-center gap-1 font-medium text-emerald-brand hover:underline cursor-pointer"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Log expense</span>
        </button>
      </div>
    </article>
  );
}
