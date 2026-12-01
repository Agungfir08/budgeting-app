"use client";

import { Button } from "@/components/ui/button";
import { useDashboardModals } from "@/components/shared/dashboard-modal-context";

export function AddTransactionTrigger({
  fullWidthOnMobile = true,
  label = "Add transaction",
}: {
  fullWidthOnMobile?: boolean;
  label?: string;
}) {
  const { openTransactionModal } = useDashboardModals();

  return (
    <Button
      variant="primary"
      onClick={() => openTransactionModal()}
      className={fullWidthOnMobile ? "w-full sm:w-auto" : undefined}
    >
      {label}
    </Button>
  );
}

export function CreateBudgetTrigger({
  label = "Create budget",
}: {
  label?: string;
}) {
  const { openBudgetModal } = useDashboardModals();

  return (
    <Button
      variant="primary"
      onClick={() => openBudgetModal()}
      className="w-full sm:w-auto"
    >
      {label}
    </Button>
  );
}
