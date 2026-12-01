import Link from "next/link";
import type { Transaction } from "@/types/finance";
import { resolveCategoryColor } from "@/constants/categories";
import { formatShortDate, formatSignedCurrency } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  Panel,
  PanelHeader,
  PanelSubtitle,
  PanelTitle,
} from "@/components/ui/card";
import { CategoryTag } from "@/components/ui/badge";
import { CategoryDot } from "@/components/shared/category-dot";
import { AddTransactionTrigger } from "@/components/shared/modal-triggers";

export interface RecentActivityCardProps {
  transactions: readonly Transaction[];
  budgetColorMap: ReadonlyMap<string, string>;
  className?: string;
}

export function RecentActivityCard({
  transactions,
  budgetColorMap,
  className,
}: RecentActivityCardProps) {
  return (
    <Panel className={className}>
      <PanelHeader className="mb-4">
        <div>
          <PanelTitle>Recent activity</PanelTitle>
          <PanelSubtitle>Latest income and expenses</PanelSubtitle>
        </div>
        <Link
          href="/activity"
          className="shrink-0 pt-0.5 text-[13px] font-medium text-emerald-brand hover:underline"
        >
          See all
        </Link>
      </PanelHeader>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle bg-surface-subtle/70 px-4 py-9 text-center">
          <p className="text-[14px] font-medium text-ink">
            Belum ada aktivitas keuangan
          </p>
          <p className="mt-1 mb-4 max-w-[34ch] text-[12.5px] text-ink-muted">
            Catat pemasukan atau pengeluaran pertama Anda untuk mulai melacak
            keuangan.
          </p>
          <AddTransactionTrigger
            fullWidthOnMobile={false}
            label="Add first transaction"
          />
        </div>
      ) : (
        <div>
          {/* Clean Table Header (Desktop & Tablet) */}
          <div className="hidden grid-cols-[1.6fr_1fr_0.75fr_0.9fr] items-center gap-3 rounded-xl bg-canvas px-4 py-2.5 text-[12px] font-medium text-ink-muted sm:grid">
            <span>Description</span>
            <span>Category</span>
            <span>Date</span>
            <span className="text-right">Amount</span>
          </div>

          <ul className="divide-y divide-border-subtle">
            {transactions.map((tx) => {
              const catColor = resolveCategoryColor(
                tx.category,
                budgetColorMap
              );

              return (
                <li
                  key={tx.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-3 px-1 py-3.5 transition-colors duration-150 hover:bg-canvas/55 sm:grid-cols-[1.6fr_1fr_0.75fr_0.9fr] sm:rounded-lg sm:px-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <CategoryDot color={catColor} />
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-medium text-ink">
                        {tx.title}
                      </div>
                      <div className="truncate text-[12px] text-ink-muted tabular-nums">
                        <span className="sm:hidden">
                          {tx.category} · {formatShortDate(tx.date)}
                        </span>
                        {tx.note ? (
                          <span className="hidden sm:inline">{tx.note}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="hidden min-w-0 sm:flex">
                    <CategoryTag label={tx.category} color={catColor} />
                  </div>

                  <div className="hidden text-[13px] text-ink-muted tabular-nums sm:block">
                    {formatShortDate(tx.date)}
                  </div>

                  <div
                    className={cn(
                      "shrink-0 text-right text-[14px] font-semibold tabular-nums",
                      tx.type === "income" ? "text-emerald-brand" : "text-ink"
                    )}
                  >
                    {formatSignedCurrency(tx.amount, tx.type)}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Panel>
  );
}
