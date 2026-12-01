"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Search,
  Trash2,
  Wallet,
} from "lucide-react";
import type { Transaction, TransactionType } from "@/types/finance";
import { resolveCategoryColor } from "@/constants/categories";
import {
  formatCompactCurrency,
  formatCurrency,
  formatSignedCurrency,
} from "@/lib/format";
import { cn } from "@/lib/cn";
import { deleteTransactionAction } from "@/app/(dashboard)/actions";
import { Input, Select } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Panel } from "@/components/ui/card";
import { CategoryTag } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { CategoryDot } from "@/components/shared/category-dot";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDashboardModals } from "@/components/shared/dashboard-modal-context";

type ActivityTypeFilter = "all" | TransactionType;

const PAGE_SIZE = 5;

const TYPE_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "income", label: "Income" },
  { value: "expense", label: "Expenses" },
] as const;

export interface ActivityViewProps {
  transactions: readonly Transaction[];
  budgetColors: Record<string, string>;
}

export function ActivityView({
  transactions,
  budgetColors,
}: ActivityViewProps) {
  const router = useRouter();
  const { openTransactionModal } = useDashboardModals();

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ActivityTypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const budgetColorMap = useMemo(
    () => new Map<string, string>(Object.entries(budgetColors)),
    [budgetColors]
  );

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const tx of transactions) {
      unique.add(tx.category);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [transactions]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (categoryFilter !== "all" && tx.category !== categoryFilter) {
        return false;
      }
      if (
        query &&
        !(
          tx.title.toLowerCase().includes(query) ||
          tx.note.toLowerCase().includes(query) ||
          tx.category.toLowerCase().includes(query)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const totals = useMemo(() => {
    let income = 0;
    let incomeCount = 0;
    let expenses = 0;
    let expenseCount = 0;
    for (const tx of filtered) {
      if (tx.type === "income") {
        income += tx.amount;
        incomeCount += 1;
      } else {
        expenses += tx.amount;
        expenseCount += 1;
      }
    }
    return {
      income,
      incomeCount,
      expenses,
      expenseCount,
      net: income - expenses,
    };
  }, [filtered]);

  const groupedByDate = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);
    const groups = new Map<string, Transaction[]>();
    for (const tx of pageItems) {
      const existing = groups.get(tx.date);
      if (existing) existing.push(tx);
      else groups.set(tx.date, [tx]);
    }
    return Array.from(groups.entries());
  }, [filtered, safePage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleTypeChange = (nextType: ActivityTypeFilter) => {
    setTypeFilter(nextType);
    setCurrentPage(1);
  };

  const handleCategoryChange = (nextCategory: string) => {
    setCategoryFilter(nextCategory);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setCurrentPage(1);
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    setDeleteError(null);

    startDeleteTransition(async () => {
      const result = await deleteTransactionAction(pendingDelete.id);
      if (!result.ok) {
        setDeleteError(result.error);
        return;
      }
      setPendingDelete(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      {/* Filtered Summary KPI Strip */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="min-w-0 rounded-2xl border border-border-subtle bg-surface p-3.5 shadow-[0_1px_2px_rgba(20,35,31,0.04)] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] font-medium text-ink-muted sm:text-[13px]">
              <span className="sm:hidden">Income</span>
              <span className="hidden sm:inline">Filtered income</span>
            </span>
            <span
              aria-hidden="true"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-soft text-emerald-brand sm:inline-flex"
            >
              <ArrowDownLeft className="h-4 w-4" />
            </span>
          </div>
          <div
            className="mt-2 truncate text-[14px] font-semibold tracking-[-0.01em] text-emerald-brand tabular-nums sm:text-[20px]"
            title={formatSignedCurrency(totals.income, "income")}
          >
            <span className="sm:hidden">
              +{formatCompactCurrency(totals.income)}
            </span>
            <span className="hidden sm:inline">
              {formatSignedCurrency(totals.income, "income")}
            </span>
          </div>
          <p className="mt-1 hidden text-[12px] text-ink-faint tabular-nums sm:block">
            {totals.incomeCount}{" "}
            {totals.incomeCount === 1 ? "entry" : "entries"} matched
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-border-subtle bg-surface p-3.5 shadow-[0_1px_2px_rgba(20,35,31,0.04)] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] font-medium text-ink-muted sm:text-[13px]">
              <span className="sm:hidden">Expenses</span>
              <span className="hidden sm:inline">Filtered expenses</span>
            </span>
            <span
              aria-hidden="true"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-crimson-soft text-crimson sm:inline-flex"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <div
            className="mt-2 truncate text-[14px] font-semibold tracking-[-0.01em] text-ink tabular-nums sm:text-[20px]"
            title={formatSignedCurrency(totals.expenses, "expense")}
          >
            <span className="sm:hidden">
              -{formatCompactCurrency(totals.expenses)}
            </span>
            <span className="hidden sm:inline">
              {formatSignedCurrency(totals.expenses, "expense")}
            </span>
          </div>
          <p className="mt-1 hidden text-[12px] text-ink-faint tabular-nums sm:block">
            {totals.expenseCount}{" "}
            {totals.expenseCount === 1 ? "entry" : "entries"} matched
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-border-subtle bg-surface p-3.5 shadow-[0_1px_2px_rgba(20,35,31,0.04)] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] font-medium text-ink-muted sm:text-[13px]">
              <span className="sm:hidden">Net</span>
              <span className="hidden sm:inline">Net total</span>
            </span>
            <span
              aria-hidden="true"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-canvas text-ink-muted sm:inline-flex"
            >
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div
            className={cn(
              "mt-2 truncate text-[14px] font-semibold tracking-[-0.01em] tabular-nums sm:text-[20px]",
              totals.net < 0 ? "text-crimson" : "text-ink"
            )}
            title={formatSignedCurrency(totals.net, "net")}
          >
            <span className="sm:hidden">
              {totals.net < 0 ? "-" : ""}
              {formatCompactCurrency(totals.net)}
            </span>
            <span className="hidden sm:inline">
              {formatSignedCurrency(totals.net, "net")}
            </span>
          </div>
          <p className="mt-1 hidden text-[12px] text-ink-faint tabular-nums sm:block">
            {filtered.length} total{" "}
            {filtered.length === 1 ? "activity" : "activities"}
          </p>
        </div>
      </div>

      {/* Filter Toolbar Card */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-3.5 shadow-[0_1px_2px_rgba(20,35,31,0.04)] sm:p-4">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <div className="w-full md:flex-1 lg:max-w-[340px]">
            <Input
              id="activity-search"
              name="search"
              type="search"
              autoComplete="off"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              aria-label="Search merchant or note"
              placeholder="Search merchant or note…"
              leadingIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <SegmentedControl
            options={TYPE_FILTER_OPTIONS}
            value={typeFilter}
            onChange={handleTypeChange}
            variant="ink"
            ariaLabel="Filter by transaction type"
            className="w-full md:w-auto md:min-w-[236px]"
          />

          <div className="w-full md:w-[186px]">
            <Select
              id="activity-category-filter"
              name="categoryFilter"
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(event) => handleCategoryChange(event.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {/* Structured Date-Grouped Transaction Table */}
      <Panel padded={false} className="overflow-hidden">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <p className="font-serif text-[20px] text-ink">
              Belum ada aktivitas tercatat
            </p>
            <p className="mt-1 mb-5 max-w-[36ch] text-[13px] text-ink-muted">
              Mulai catat pemasukan dan pengeluaran Anda agar seluruh ringkasan
              keuangan terpantau otomatis.
            </p>
            <Button
              variant="primary"
              onClick={() => openTransactionModal()}
            >
              Add first transaction
            </Button>
          </div>
        ) : groupedByDate.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
            <p className="text-[14px] text-ink-muted">
              Tidak ada transaksi yang cocok dengan filter saat ini.
            </p>
            <Button
              variant="secondary"
              onClick={handleResetFilters}
              className="mt-3"
            >
              Reset filter
            </Button>
          </div>
        ) : (
          <>
            {/* Column Header Bar */}
            <div className="hidden grid-cols-[1fr_148px_minmax(124px,auto)_72px] items-center gap-3 border-b border-border-subtle bg-canvas px-5 py-3 text-[12px] font-medium text-ink-muted sm:grid">
              <span>Description</span>
              <span>Category</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Actions</span>
            </div>

            <div>
              {groupedByDate.map(([date, items]) => (
                <div
                  key={date}
                  className="border-b border-border-subtle last:border-b-0"
                >
                  <div className="border-b border-border-subtle bg-surface-subtle/90 px-4 py-2 text-[12px] font-semibold text-ink-muted tabular-nums sm:px-5">
                    {date}
                  </div>

                  <ul className="divide-y divide-border-subtle">
                    {items.map((tx) => {
                      const catColor = resolveCategoryColor(
                        tx.category,
                        budgetColorMap
                      );

                      return (
                        <li
                          key={tx.id}
                          className="grid grid-cols-[1fr_auto_auto] items-center gap-2.5 px-4 py-3.5 transition-colors duration-150 hover:bg-canvas/55 sm:grid-cols-[1fr_148px_minmax(124px,auto)_72px] sm:gap-3 sm:px-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <CategoryDot color={catColor} />
                            <div className="min-w-0">
                              <div className="truncate text-[14px] font-medium text-ink">
                                {tx.title}
                              </div>
                              <div className="truncate text-[12px] text-ink-muted">
                                <span className="font-medium text-ink sm:hidden">
                                  {tx.category}
                                  {tx.note ? " – " : ""}
                                </span>
                                {tx.note || (
                                  <span className="hidden sm:inline">—</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="hidden min-w-0 sm:flex">
                            <CategoryTag label={tx.category} color={catColor} />
                          </div>

                          <div
                            className={cn(
                              "text-right text-[13.5px] font-semibold tabular-nums sm:text-[14px]",
                              tx.type === "income"
                                ? "text-emerald-brand"
                                : "text-ink"
                            )}
                          >
                            {formatSignedCurrency(tx.amount, tx.type)}
                          </div>

                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                openTransactionModal({ transaction: tx })
                              }
                              aria-label={`Edit ${tx.title}`}
                              title="Edit transaction"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-faint transition-colors duration-150 hover:bg-emerald-soft hover:text-emerald-brand cursor-pointer"
                            >
                              <Pencil
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError(null);
                                setPendingDelete(tx);
                              }}
                              aria-label={`Delete ${tx.title}`}
                              title="Delete transaction"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-faint transition-colors duration-150 hover:bg-crimson-soft hover:text-crimson cursor-pointer"
                            >
                              <Trash2
                                aria-hidden="true"
                                className="h-4 w-4"
                              />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </Panel>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete transaction"
        description={
          pendingDelete
            ? `Hapus "${pendingDelete.title}" (${formatCurrency(pendingDelete.amount)})? Tindakan ini tidak dapat dibatalkan.`
            : ""
        }
        confirmLabel="Delete"
        pendingLabel="Deleting…"
        isPending={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          setDeleteError(null);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
