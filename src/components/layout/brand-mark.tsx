import { cn } from "@/lib/cn";

export interface BrandMarkProps {
  tone?: "dark" | "light";
  size?: "md" | "sm";
  className?: string;
}

export function BrandMark({
  tone = "dark",
  size = "md",
  className,
}: BrandMarkProps) {
  return (
    <span
      translate="no"
      className={cn(
        "inline-flex items-center gap-2.5 font-serif font-medium tracking-[-0.02em] select-none",
        size === "sm" ? "text-[22px]" : "text-[26px]",
        tone === "light" ? "text-[#F2F5F3]" : "text-ink",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="inline-block h-3 w-3 shrink-0 rounded-[3px] bg-emerald-brand"
      />
      <span>Brim</span>
    </span>
  );
}
