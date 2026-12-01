import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
export type ButtonSize = "default" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-emerald-brand text-white hover:bg-emerald-hover font-medium shadow-[0_1px_2px_rgba(20,35,31,0.06)]",
  secondary:
    "bg-surface text-ink border border-border-strong hover:bg-canvas font-medium",
  ghost:
    "bg-transparent text-ink-muted hover:bg-canvas hover:text-ink font-medium",
  link: "bg-transparent text-emerald-brand hover:underline font-medium p-0 h-auto rounded-none",
};

const sizeClasses: Record<ButtonSize, string> = {
  default: "h-10 px-[18px] text-[14px] rounded-lg",
  lg: "h-11 px-[18px] text-[14px] rounded-lg",
  icon: "h-[34px] w-[34px] p-0 rounded-lg",
};

export function Button({
  variant = "primary",
  size = "default",
  fullWidth = false,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-50",
        variantClasses[variant],
        variant !== "link" && sizeClasses[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
