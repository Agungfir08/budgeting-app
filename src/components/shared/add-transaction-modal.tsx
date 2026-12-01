"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "@/constants/categories";
import { getTodayIsoDate } from "@/lib/format";
import {
  createTransactionAction,
  updateTransactionAction,
} from "@/app/(dashboard)/actions";
import type { Transaction, TransactionType } from "@/types/finance";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { FormField, Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const TX_TYPE_OPTIONS = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
] as const;

export interface AddTransactionModalProps {
  open: boolean;
  transaction: Transaction | null;
  defaultCategory?: string;
  expenseCategories: readonly string[];
  onClose: () => void;
}

export function AddTransactionModal({
  open,
  transaction,
  defaultCategory,
  expenseCategories,
  onClose,
}: AddTransactionModalProps) {
  const router = useRouter();
  const isEditing = transaction !== null;

  const availableExpenseCategories = useMemo(() => {
    const merged = new Set<string>([
      ...expenseCategories,
      ...DEFAULT_EXPENSE_CATEGORIES,
    ]);
    if (transaction?.type === "expense" && transaction.category) {
      merged.add(transaction.category);
    }
    if (defaultCategory) {
      merged.add(defaultCategory);
    }
    return Array.from(merged);
  }, [expenseCategories, transaction, defaultCategory]);

  const availableIncomeCategories = useMemo(() => {
    const merged = new Set<string>(INCOME_CATEGORIES);
    if (transaction?.type === "income" && transaction.category) {
      merged.add(transaction.category);
    }
    return Array.from(merged);
  }, [transaction]);

  const [txType, setTxType] = useState<TransactionType>(
    transaction?.type ?? "expense"
  );
  const [title, setTitle] = useState(transaction?.title ?? "");
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : ""
  );
  const [category, setCategory] = useState(
    transaction?.category ??
      defaultCategory ??
      availableExpenseCategories[0] ??
      "Groceries"
  );
  const [date, setDate] = useState(transaction?.date ?? getTodayIsoDate());
  const [note, setNote] = useState(transaction?.note ?? "");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const categoryOptions =
    txType === "income"
      ? availableIncomeCategories
      : availableExpenseCategories;
  const activeCategory = categoryOptions.includes(category)
    ? category
    : categoryOptions[0];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const parsedAmount = Number(amount);
    if (!title.trim()) {
      setErrorMessage("Deskripsi transaksi wajib diisi.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage("Masukkan nominal Rupiah lebih besar dari 0.");
      return;
    }

    const payload = {
      title: title.trim(),
      type: txType,
      category: activeCategory,
      amount: parsedAmount,
      date,
      note: note.trim(),
    };

    startTransition(async () => {
      const result = isEditing
        ? await updateTransactionAction(transaction.id, payload)
        : await createTransactionAction(payload);

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      onClose();
      router.refresh();
    });
  };

  return (
    <Modal
      open={open}
      onClose={isPending ? () => undefined : onClose}
      title={isEditing ? "Edit transaction" : "Add transaction"}
      titleId="add-transaction-modal-title"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage ? (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-lg border border-crimson/20 bg-crimson-soft px-3 py-2 text-[13px] text-crimson"
          >
            {errorMessage}
          </div>
        ) : null}

        <SegmentedControl
          options={TX_TYPE_OPTIONS}
          value={txType}
          onChange={(nextType) => {
            setTxType(nextType);
            setCategory(
              nextType === "income"
                ? availableIncomeCategories[0]
                : availableExpenseCategories[0]
            );
          }}
          ariaLabel="Transaction type"
        />

        <FormField id="tx-description" label="Description">
          <Input
            id="tx-description"
            name="description"
            type="text"
            autoComplete="off"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Belanja supermarket…"
            required
          />
        </FormField>

        <FormField id="tx-amount" label="Amount (Rp)">
          <Input
            id="tx-amount"
            name="amount"
            type="number"
            inputMode="numeric"
            step="any"
            min="1"
            autoComplete="off"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="75000"
            className="tabular-nums"
            required
          />
        </FormField>

        <FormField id="tx-category" label="Category">
          <Select
            id="tx-category"
            name="category"
            value={activeCategory}
            onChange={(event) => setCategory(event.target.value)}
            className="text-[14px] font-normal"
          >
            {categoryOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField id="tx-date" label="Date">
          <Input
            id="tx-date"
            name="date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="tabular-nums"
            required
          />
        </FormField>

        <FormField id="tx-note" label="Note (optional)">
          <Input
            id="tx-note"
            name="note"
            type="text"
            autoComplete="off"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. Kebutuhan bulanan…"
          />
        </FormField>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isPending}>
            {isPending
              ? isEditing
                ? "Updating…"
                : "Saving…"
              : isEditing
                ? "Save changes"
                : "Save transaction"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
