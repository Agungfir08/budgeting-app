"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CATEGORY_ACCENTS } from "@/constants/categories";
import {
  createBudgetAction,
  updateBudgetAction,
} from "@/app/(dashboard)/actions";
import type { BudgetRecord } from "@/types/finance";
import { cn } from "@/lib/cn";
import { Modal } from "@/components/ui/modal";
import { FormField, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface CreateBudgetModalProps {
  open: boolean;
  budget: BudgetRecord | null;
  onClose: () => void;
}

export function CreateBudgetModal({
  open,
  budget,
  onClose,
}: CreateBudgetModalProps) {
  const router = useRouter();
  const isEditing = budget !== null;

  const [categoryName, setCategoryName] = useState(budget?.category ?? "");
  const [monthlyLimit, setMonthlyLimit] = useState(
    budget ? String(budget.limit) : ""
  );
  const [selectedAccent, setSelectedAccent] = useState<string>(
    budget?.color ?? CATEGORY_ACCENTS[0].value
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const parsedLimit = Number(monthlyLimit);
    if (!categoryName.trim()) {
      setErrorMessage("Nama kategori budget wajib diisi.");
      return;
    }
    if (!Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      setErrorMessage("Batas anggaran bulanan harus lebih besar dari Rp 0.");
      return;
    }

    const payload = {
      category: categoryName.trim(),
      limit: parsedLimit,
      color: selectedAccent,
    };

    startTransition(async () => {
      const result = isEditing
        ? await updateBudgetAction(budget.id, payload)
        : await createBudgetAction(payload);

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
      title={isEditing ? "Edit budget" : "Create budget"}
      titleId="create-budget-modal-title"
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

        <FormField id="budget-category-name" label="Category name">
          <Input
            id="budget-category-name"
            name="categoryName"
            type="text"
            autoComplete="off"
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            placeholder="e.g. Entertainment, Healthcare…"
            required
          />
        </FormField>

        <FormField id="budget-monthly-limit" label="Monthly limit (Rp)">
          <Input
            id="budget-monthly-limit"
            name="monthlyLimit"
            type="number"
            inputMode="numeric"
            step="any"
            min="1"
            autoComplete="off"
            value={monthlyLimit}
            onChange={(event) => setMonthlyLimit(event.target.value)}
            placeholder="1500000"
            className="tabular-nums"
            required
          />
        </FormField>

        <fieldset className="space-y-2.5">
          <legend className="text-[13px] font-medium text-ink">
            Category accent
          </legend>
          <div className="flex items-center gap-3 pt-0.5">
            {CATEGORY_ACCENTS.map((swatch) => {
              const isSelected = swatch.value === selectedAccent;
              return (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => setSelectedAccent(swatch.value)}
                  aria-label={`Select ${swatch.label} accent`}
                  aria-pressed={isSelected}
                  className={cn(
                    "h-7 w-7 rounded-full transition-transform duration-150 hover:scale-105 cursor-pointer",
                    isSelected &&
                      "ring-2 ring-ink ring-offset-2 ring-offset-surface"
                  )}
                  style={{ backgroundColor: swatch.value }}
                />
              );
            })}
          </div>
        </fieldset>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isPending}>
            {isPending
              ? isEditing
                ? "Updating…"
                : "Creating…"
              : isEditing
                ? "Save changes"
                : "Create budget"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
