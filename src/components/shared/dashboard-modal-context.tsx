"use client";

import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { BudgetRecord, Transaction } from "@/types/finance";
import { AddTransactionModal } from "@/components/shared/add-transaction-modal";
import { CreateBudgetModal } from "@/components/shared/create-budget-modal";

export interface OpenTransactionModalOptions {
  preselectedCategory?: string;
  transaction?: Transaction;
}

interface DashboardModalContextValue {
  openTransactionModal: (options?: OpenTransactionModalOptions) => void;
  openBudgetModal: (budget?: BudgetRecord) => void;
  closeModal: () => void;
}

const DashboardModalContext = createContext<DashboardModalContextValue | null>(
  null
);

export function useDashboardModals(): DashboardModalContextValue {
  const ctx = use(DashboardModalContext);
  if (!ctx) {
    throw new Error(
      "useDashboardModals must be used within a DashboardModalProvider"
    );
  }
  return ctx;
}

export interface DashboardModalProviderProps {
  expenseCategories: readonly string[];
  children: ReactNode;
}

export function DashboardModalProvider({
  expenseCategories,
  children,
}: DashboardModalProviderProps) {
  const [activeModal, setActiveModal] = useState<
    "none" | "transaction" | "budget"
  >("none");
  const [preselectedCategory, setPreselectedCategory] = useState<
    string | undefined
  >(undefined);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [editingBudget, setEditingBudget] = useState<BudgetRecord | null>(null);
  const [modalKey, setModalKey] = useState(0);

  const openTransactionModal = useCallback(
    (options?: OpenTransactionModalOptions) => {
      setEditingTransaction(options?.transaction ?? null);
      setPreselectedCategory(options?.preselectedCategory);
      setModalKey((k) => k + 1);
      setActiveModal("transaction");
    },
    []
  );

  const openBudgetModal = useCallback((budget?: BudgetRecord) => {
    setEditingBudget(budget ?? null);
    setModalKey((k) => k + 1);
    setActiveModal("budget");
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal("none");
    setEditingTransaction(null);
    setEditingBudget(null);
    setPreselectedCategory(undefined);
  }, []);

  const value = useMemo<DashboardModalContextValue>(
    () => ({
      openTransactionModal,
      openBudgetModal,
      closeModal,
    }),
    [openTransactionModal, openBudgetModal, closeModal]
  );

  return (
    <DashboardModalContext value={value}>
      {children}
      <AddTransactionModal
        key={`tx-${modalKey}`}
        open={activeModal === "transaction"}
        transaction={editingTransaction}
        defaultCategory={preselectedCategory}
        expenseCategories={expenseCategories}
        onClose={closeModal}
      />
      <CreateBudgetModal
        key={`bud-${modalKey}`}
        open={activeModal === "budget"}
        budget={editingBudget}
        onClose={closeModal}
      />
    </DashboardModalContext>
  );
}
