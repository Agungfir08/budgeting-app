import { Layers, PieChart, TrendingUp, Wallet } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Panel } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";

export interface BudgetOverviewCardProps {
  totalBudgeted: number;
  totalSpent: number;
  remaining: number;
  utilizationPct: number;
  categoryCount: number;
}

export function BudgetOverviewCard({
  totalBudgeted,
  totalSpent,
  remaining,
  utilizationPct,
  categoryCount,
}: BudgetOverviewCardProps) {
  const tone =
    totalSpent > totalBudgeted
      ? "crimson"
      : utilizationPct >= 80
        ? "ochre"
        : "emerald";

  return (
    <Panel className="mb-5 lg:mb-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-ink-muted">
            Total monthly budget
          </p>
          <div className="mt-1.5 font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.02em] text-ink tabular-nums sm:text-[38px]">
            {formatCurrency(totalBudgeted)}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-canvas text-emerald-brand"
        >
          <PieChart className="h-[18px] w-[18px]" />
        </div>
      </div>

      {/* Recessed 3-Tile Budget Summary */}
      <div className="mt-5 rounded-xl border border-border-subtle/75 bg-canvas/85 p-2">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="min-w-0 rounded-lg border border-border-subtle/80 bg-surface p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-ink-muted">
                Spent across budgets
              </span>
              <TrendingUp
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-ink-muted"
              />
            </div>
            <div className="mt-1.5 truncate text-[16px] font-semibold tracking-[-0.01em] text-ink tabular-nums sm:text-[18px]">
              {formatCurrency(totalSpent)}
            </div>
            <p className="mt-1 text-[11.5px] text-ink-faint">
              Tracked this month
            </p>
          </div>

          <div className="min-w-0 rounded-lg border border-border-subtle/80 bg-surface p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-ink-muted">
                Remaining to spend
              </span>
              <Wallet
                aria-hidden="true"
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  remaining < 0 ? "text-crimson" : "text-emerald-brand"
                )}
              />
            </div>
            <div
              className={cn(
                "mt-1.5 truncate text-[16px] font-semibold tracking-[-0.01em] tabular-nums sm:text-[18px]",
                remaining < 0 ? "text-crimson" : "text-emerald-brand"
              )}
            >
              {remaining < 0 ? "-" : ""}
              {formatCurrency(remaining)}
            </div>
            <p className="mt-1 text-[11.5px] text-ink-faint">
              {remaining < 0 ? "Over total budget" : "Available balance"}
            </p>
          </div>

          <div className="min-w-0 rounded-lg border border-border-subtle/80 bg-surface p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-ink-muted">
                Active categories
              </span>
              <Layers
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-ink-muted"
              />
            </div>
            <div className="mt-1.5 text-[16px] font-semibold tracking-[-0.01em] text-ink tabular-nums sm:text-[18px]">
              {categoryCount}{" "}
              <span className="text-[13px] font-normal text-ink-muted">
                {categoryCount === 1 ? "category" : "categories"}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-ink-faint">
              Monthly limits configured
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-border-subtle pt-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-[12.5px] text-ink-muted">
          <span className="font-medium">Overall budget utilization</span>
          <span className="tabular-nums">
            <strong className="font-semibold text-ink">
              {formatPercent(utilizationPct, 0)}
            </strong>{" "}
            used
          </span>
        </div>
        <ProgressBar
          value={utilizationPct}
          tone={tone}
          delayMs={80}
          ariaLabel={`Overall budget utilization: ${formatPercent(utilizationPct, 0)} used`}
        />
      </div>
    </Panel>
  );
}
