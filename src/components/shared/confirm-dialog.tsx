"use client";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  pendingLabel?: string;
  isPending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  pendingLabel = "Deleting…",
  isPending = false,
  error = null,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={isPending ? () => undefined : onClose}
      title={title}
      titleId="confirm-dialog-title"
    >
      <div className="space-y-4">
        <p className="text-[14px] leading-relaxed text-ink-muted">
          {description}
        </p>

        {error ? (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-lg border border-crimson/20 bg-crimson-soft px-3 py-2 text-[13px] text-crimson"
          >
            {error}
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={onConfirm}
            disabled={isPending}
            className="bg-crimson hover:bg-crimson/90"
          >
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
