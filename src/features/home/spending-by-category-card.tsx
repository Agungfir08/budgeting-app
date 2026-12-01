import type { CategorySpendingItem } from "@/types/finance";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  Panel,
  PanelHeader,
  PanelSubtitle,
  PanelTitle,
} from "@/components/ui/card";

export interface SpendingByCategoryCardProps {
  items: readonly CategorySpendingItem[];
  className?: string;
}

export function SpendingByCategoryCard({
  items,
  className,
}: SpendingByCategoryCardProps) {
  return (
    <Panel className={cn("flex flex-col", className)}>
      <PanelHeader className="mb-4">
        <div>
          <PanelTitle>Spending by category</PanelTitle>
          <PanelSubtitle>Monthly expense distribution</PanelSubtitle>
        </div>
      </PanelHeader>

      {items.length === 0 ? (
        <div className="flex min-h-[216px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle bg-surface-subtle/70 px-4 text-center">
          <p className="text-[14px] font-medium text-ink">
            Belum ada pengeluaran bulan ini
          </p>
          <p className="mt-1 max-w-[30ch] text-[12.5px] text-ink-muted">
            Distribusi pengeluaran berdasarkan kategori akan tampil otomatis di
            sini.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => {
            const barWidth = Math.max(8, Math.min(100, item.percentage));

            return (
              <li key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-ink">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 tabular-nums">
                    <span
                      className="text-[12px] text-ink-muted"
                      title={formatCurrency(item.amount)}
                    >
                      {formatCompactCurrency(item.amount)}
                    </span>
                    <span className="min-w-[34px] text-right font-semibold text-ink">
                      {item.percentage}%
                    </span>
                  </div>
                </div>

                <div
                  role="progressbar"
                  aria-valuenow={item.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.category}: ${item.percentage}% (${formatCurrency(item.amount)})`}
                  className="h-2.5 w-full overflow-hidden rounded-md bg-canvas ring-1 ring-inset ring-border-subtle/70"
                >
                  <div
                    className="h-full"
                    style={{ width: `${barWidth}%` }}
                  >
                    <div
                      className="animate-bar-x h-full w-full rounded-md"
                      style={{
                        backgroundColor: item.color,
                        animationDelay: `${index * 75}ms`,
                      }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
