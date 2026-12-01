import type { BudgetStatus } from "@/types/finance";
import { cn } from "@/lib/cn";

const statusStyles: Record<BudgetStatus, { bg: string; label: string }> = {
  "on-track": {
    bg: "bg-emerald-soft text-emerald-brand",
    label: "On track",
  },
  "near-limit": {
    bg: "bg-ochre-soft text-ochre-text",
    label: "Near limit",
  },
  "over-budget": {
    bg: "bg-crimson-soft text-crimson",
    label: "Over budget",
  },
};

export interface StatusPillProps {
  status: BudgetStatus;
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  const { bg, label } = statusStyles[status];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-[3px] text-[11.5px] font-semibold leading-tight",
        bg,
        className
      )}
    >
      {label}
    </span>
  );
}

export interface CategoryTagProps {
  label: string;
  color?: string;
  className?: string;
}

export function CategoryTag({ label, color, className }: CategoryTagProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border border-border-subtle/80 bg-canvas px-2.5 py-0.5 text-[12px] font-medium text-ink-muted",
        className
      )}
    >
      {color ? (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
      ) : null}
      <span className="truncate">{label}</span>
    </span>
  );
}
