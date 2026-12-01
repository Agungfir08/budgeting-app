import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-3 border-t border-border-subtle bg-surface-subtle px-3.5 py-3 sm:flex-row sm:px-5",
        className
      )}
    >
      <p className="text-[12px] text-ink-muted tabular-nums sm:text-[13px]">
        Showing{" "}
        <span className="font-semibold text-ink">
          {startItem}–{endItem}
        </span>{" "}
        of <span className="font-semibold text-ink">{totalItems}</span>{" "}
        activities
      </p>

      {totalPages > 1 ? (
        <nav aria-label="Activity pagination" className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-canvas disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          {pages.map((page) => {
            const isCurrent = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-label={`Page ${page}`}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[13px] tabular-nums transition-colors duration-150 cursor-pointer",
                  isCurrent
                    ? "bg-emerald-brand font-semibold text-white"
                    : "border border-border-subtle bg-surface font-medium text-ink-muted hover:bg-canvas hover:text-ink"
                )}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next page"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-canvas disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </nav>
      ) : null}
    </div>
  );
}
