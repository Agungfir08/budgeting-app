import Link from "next/link";
import { cn } from "@/lib/cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  href?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange?: (value: T) => void;
  variant?: "surface" | "ink";
  ariaLabel: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  variant = "surface",
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  const isInk = variant === "ink";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "grid rounded-lg border border-border-subtle p-[3px]",
        isInk ? "bg-surface" : "bg-canvas",
        options.length === 2 ? "grid-cols-2" : "grid-cols-3",
        className
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        const itemClasses = cn(
          "inline-flex items-center justify-center rounded-[6px] px-3 py-2 text-center text-[13px] sm:text-[14px] font-medium transition-colors duration-150 cursor-pointer",
          isActive
            ? isInk
              ? "bg-ink text-white font-semibold"
              : "bg-surface text-ink font-semibold shadow-[0_1px_2px_rgba(20,35,31,0.08)]"
            : "text-ink-muted hover:text-ink"
        );

        if (option.href) {
          return (
            <Link
              key={option.value}
              href={option.href}
              role="tab"
              aria-selected={isActive}
              className={itemClasses}
            >
              {option.label}
            </Link>
          );
        }

        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(option.value)}
            className={itemClasses}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
