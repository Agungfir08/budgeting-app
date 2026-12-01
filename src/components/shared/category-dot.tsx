import { cn } from "@/lib/cn";

export interface CategoryDotProps {
  color: string;
  className?: string;
}

export function CategoryDot({ color, className }: CategoryDotProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full", className)}
      style={{ backgroundColor: color }}
    />
  );
}
