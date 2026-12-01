import { cn } from "@/lib/cn";

export type ProgressTone = "emerald" | "ochre" | "crimson";

export interface ProgressBarProps {
  value: number;
  tone?: ProgressTone;
  color?: string;
  height?: "sm" | "md";
  delayMs?: number;
  ariaLabel?: string;
  className?: string;
}

const toneClasses: Record<ProgressTone, string> = {
  emerald: "bg-emerald-brand",
  ochre: "bg-ochre",
  crimson: "bg-crimson",
};

export function ProgressBar({
  value,
  tone = "emerald",
  color,
  height = "md",
  delayMs = 0,
  ariaLabel,
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      className={cn(
        "w-full overflow-hidden rounded-full bg-canvas ring-1 ring-inset ring-border-subtle/80",
        height === "sm" ? "h-1.5" : "h-2",
        className
      )}
    >
      {clamped > 0 ? (
        <div
          className="h-full"
          style={{ width: `${clamped}%` }}
        >
          <div
            className={cn(
              "animate-bar-x h-full w-full rounded-full",
              !color && toneClasses[tone]
            )}
            style={{
              backgroundColor: color,
              animationDelay: delayMs > 0 ? `${delayMs}ms` : undefined,
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
