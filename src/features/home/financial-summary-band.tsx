import {
  ArrowDownLeft,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  formatCompactCurrency,
  formatPercent,
  formatSignedCurrency,
} from "@/lib/format";
import { cn } from "@/lib/cn";
import { Panel } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";

export interface FinancialSummaryBandProps {
  netBalance: number;
  totalIncome: number;
  incomeCount: number;
  totalExpenses: number;
  expenseCount: number;
  savingsRate: number;
  spendingPct: number;
  className?: string;
}

export function FinancialSummaryBand({
  netBalance,
  totalIncome,
  incomeCount,
  totalExpenses,
  expenseCount,
  savingsRate,
  spendingPct,
  className,
}: FinancialSummaryBandProps) {
  const monthlyNet = totalIncome - totalExpenses;
  const paceTone =
    spendingPct >= 100 ? "crimson" : spendingPct >= 80 ? "ochre" : "emerald";
  const isPositiveMonthlyNet = monthlyNet >= 0;

  return (
    <Panel className={cn("flex flex-col justify-between", className)}>
      <div>
        {/* Card Top Bar */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-ink-muted">
              Net balance
            </p>
            <div className="mt-1.5 font-serif text-[32px] font-normal leading-[1.08] tracking-[-0.02em] text-ink tabular-nums sm:text-[40px]">
              {formatSignedCurrency(netBalance, "net")}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-canvas text-emerald-brand"
          >
            <Wallet className="h-[18px] w-[18px]" />
          </div>
        </div>

        {/* Status & Context Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium tabular-nums",
              savingsRate > 0
                ? "bg-emerald-soft text-emerald-brand"
                : "bg-canvas text-ink-muted"
            )}
          >
            <TrendingUp aria-hidden="true" className="h-3.5 w-3.5" />
            {formatPercent(savingsRate, 1)} savings rate
          </span>
          <span className="text-ink-faint">Across all recorded entries</span>
        </div>

        {/* Recessed 3-Tile KPI Strip */}
        <div className="mt-5 rounded-xl border border-border-subtle/75 bg-canvas/85 p-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {/* Monthly Income */}
            <div className="min-w-0 rounded-lg border border-border-subtle/80 bg-surface p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-ink-muted">
                  Monthly income
                </span>
                <ArrowDownLeft
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-emerald-brand"
                />
              </div>
              <div
                className="mt-1.5 truncate text-[16px] font-semibold tracking-[-0.01em] text-emerald-brand tabular-nums xl:text-[17px]"
                title={formatSignedCurrency(totalIncome, "income")}
              >
                <span className="sm:hidden lg:inline">
                  {formatSignedCurrency(totalIncome, "income")}
                </span>
                <span className="hidden sm:inline lg:hidden">
                  +{formatCompactCurrency(totalIncome)}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] text-ink-faint tabular-nums">
                {incomeCount} {incomeCount === 1 ? "entry" : "entries"} this
                month
              </p>
            </div>

            {/* Monthly Expenses */}
            <div className="min-w-0 rounded-lg border border-border-subtle/80 bg-surface p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-ink-muted">
                  Monthly expenses
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-crimson"
                />
              </div>
              <div
                className="mt-1.5 truncate text-[16px] font-semibold tracking-[-0.01em] text-ink tabular-nums xl:text-[17px]"
                title={formatSignedCurrency(totalExpenses, "expense")}
              >
                <span className="sm:hidden lg:inline">
                  {formatSignedCurrency(totalExpenses, "expense")}
                </span>
                <span className="hidden sm:inline lg:hidden">
                  -{formatCompactCurrency(totalExpenses)}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] text-ink-faint tabular-nums">
                {expenseCount} {expenseCount === 1 ? "entry" : "entries"}{" "}
                categorized
              </p>
            </div>

            {/* Monthly Net Cashflow */}
            <div className="min-w-0 rounded-lg border border-border-subtle/80 bg-surface p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-ink-muted">
                  Monthly net
                </span>
                {isPositiveMonthlyNet ? (
                  <TrendingUp
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-emerald-brand"
                  />
                ) : (
                  <TrendingDown
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-crimson"
                  />
                )}
              </div>
              <div
                className={cn(
                  "mt-1.5 truncate text-[16px] font-semibold tracking-[-0.01em] tabular-nums xl:text-[17px]",
                  isPositiveMonthlyNet ? "text-ink" : "text-crimson"
                )}
                title={formatSignedCurrency(monthlyNet, "net")}
              >
                <span className="sm:hidden lg:inline">
                  {formatSignedCurrency(monthlyNet, "net")}
                </span>
                <span className="hidden sm:inline lg:hidden">
                  {monthlyNet < 0 ? "-" : ""}
                  {formatCompactCurrency(monthlyNet)}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] text-ink-faint">
                Income minus expenses
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Spending Pace Progress */}
      <div className="mt-5 border-t border-border-subtle pt-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-[12.5px] text-ink-muted">
          <span className="font-medium">Monthly spending pace</span>
          <span className="tabular-nums">
            <strong className="font-semibold text-ink">
              {formatPercent(spendingPct, 1)}
            </strong>{" "}
            <span className="hidden sm:inline">of income </span>spent
          </span>
        </div>
        <ProgressBar
          value={spendingPct}
          tone={paceTone}
          delayMs={80}
          ariaLabel={`Monthly spending pace: ${formatPercent(spendingPct, 1)} of income spent`}
        />
      </div>
    </Panel>
  );
}
