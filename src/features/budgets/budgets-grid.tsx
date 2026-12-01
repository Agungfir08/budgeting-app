"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { BudgetCategory } from "@/types/finance";
import { formatCurrency } from "@/lib/format";
import { deleteBudgetAction } from "@/app/(dashboard)/actions";
import { BudgetCategoryCard } from "@/features/budgets/budget-category-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDashboardModals } from "@/components/shared/dashboard-modal-context";

export interface BudgetsGridProps {
  budgets: readonly BudgetCategory[];
}

export function BudgetsGrid({ budgets }: BudgetsGridProps) {
  const router = useRouter();
  const { openBudgetModal } = useDashboardModals();

  const [pendingDelete, setPendingDelete] = useState<BudgetCategory | null>(
    null
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    setDeleteError(null);

    startDeleteTransition(async () => {
      const result = await deleteBudgetAction(pendingDelete.id);
      if (!result.ok) {
        setDeleteError(result.error);
        return;
      }
      setPendingDelete(null);
      router.refresh();
    });
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        {budgets.map((budget, index) => (
          <BudgetCategoryCard
            key={budget.id}
            budget={budget}
            index={index}
            onRequestDelete={(item) => {
              setDeleteError(null);
              setPendingDelete(item);
            }}
          />
        ))}

        <button
          type="button"
          onClick={() => openBudgetModal()}
          className="group flex min-h-[192px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border-strong bg-surface/40 p-6 text-center transition-colors duration-150 hover:border-emerald-brand hover:bg-surface cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-soft text-emerald-brand transition-transform duration-150 group-hover:scale-105"
          >
            <Plus className="h-5 w-5" />
          </span>
          <span className="text-[14px] font-semibold text-emerald-brand">
            Create new category budget
          </span>
          <span className="max-w-[34ch] text-[12px] text-ink-muted">
            {budgets.length === 0
              ? "Mulai dengan kategori seperti Groceries, Household needs, atau Transport"
              : "e.g. Healthcare, Subscriptions, Entertainment"}
          </span>
        </button>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete budget"
        description={
          pendingDelete
            ? `Hapus budget kategori "${pendingDelete.category}" (${formatCurrency(pendingDelete.limit)}/bulan)? Riwayat transaksi Anda tetap tersimpan.`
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
    </>
  );
}
