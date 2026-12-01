import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface PageHeaderProps {
  title: string;
  titleId?: string;
  subtitle: string;
  action?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  titleId,
  subtitle,
  action,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "mb-5 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="min-w-0">
        <h1
          id={titleId}
          className="font-serif text-[28px] font-normal leading-[1.15] tracking-[-0.02em] text-ink text-balance sm:text-[34px]"
        >
          {title}
        </h1>
        <p className="mt-1 text-[13px] text-ink-muted sm:text-[14px]">
          {subtitle}
        </p>
      </div>
      {action ? <div className="w-full shrink-0 sm:w-auto">{action}</div> : null}
    </div>
  );
}
