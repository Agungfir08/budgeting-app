import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
}

export function Panel({
  children,
  padded = true,
  className,
  ...props
}: PanelProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border-subtle bg-surface shadow-[0_1px_2px_rgba(20,35,31,0.04),0_4px_12px_rgba(20,35,31,0.02)]",
        padded && "p-5 sm:p-6",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface PanelHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function PanelHeader({
  children,
  className,
  ...props
}: PanelHeaderProps) {
  return (
    <div
      className={cn("mb-5 flex items-start justify-between gap-3", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface PanelTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export function PanelTitle({
  children,
  className,
  ...props
}: PanelTitleProps) {
  return (
    <h2
      className={cn(
        "font-serif text-[20px] font-normal leading-[1.2] tracking-[-0.015em] text-ink text-balance",
        className
      )}
      {...props}
    >
      {children}
    </h2>
  );
}

export interface PanelSubtitleProps
  extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export function PanelSubtitle({
  children,
  className,
  ...props
}: PanelSubtitleProps) {
  return (
    <p
      className={cn("mt-0.5 text-[12.5px] text-ink-muted", className)}
      {...props}
    >
      {children}
    </p>
  );
}
