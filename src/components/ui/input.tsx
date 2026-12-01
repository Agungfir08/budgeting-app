import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FormFieldProps {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
}

export function FormField({ id, label, children, className }: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={id}
        className="block text-[13px] font-medium text-ink"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode;
}

export function Input({
  leadingIcon,
  className,
  ...props
}: InputProps) {
  if (leadingIcon) {
    return (
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 flex items-center text-ink-faint"
        >
          {leadingIcon}
        </span>
        <input
          className={cn(
            "h-10 w-full rounded-lg border border-border-strong bg-surface pl-9 pr-3 text-[14px] text-ink placeholder:text-ink-faint transition-colors duration-150 focus-visible:border-emerald-brand",
            className
          )}
          {...props}
        />
      </div>
    );
  }

  return (
    <input
      className={cn(
        "h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-[14px] text-ink placeholder:text-ink-faint transition-colors duration-150 focus-visible:border-emerald-brand",
        className
      )}
      {...props}
    />
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
}

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-10 w-full appearance-none rounded-lg border border-border-strong bg-surface pl-3 pr-9 text-[13px] font-medium text-ink transition-colors duration-150 focus-visible:border-emerald-brand cursor-pointer",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
      />
    </div>
  );
}
