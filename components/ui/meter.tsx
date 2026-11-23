import { cn } from "@/lib/utils";

export type MeterProps = {
  /** 0–100. */
  value: number;
  /** A CSS colour or `var(--…)`; defaults to the score scale. */
  color?: string;
  label?: string;
  className?: string;
  size?: "sm" | "md";
};

/** The score scale shared by the rubric and the propensity score. */
export function scoreColor(value: number): string {
  if (value >= 80) return "var(--tint-ready-ink)";
  if (value >= 65) return "var(--viz-3)";
  if (value >= 50) return "var(--viz-4)";
  return "var(--seg-risk)";
}

/** Presentational: a thin horizontal meter on the warm track. */
export function Meter({ value, color, label, className, size = "sm" }: MeterProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <span
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={label}
      className={cn("block w-full overflow-hidden rounded-pill bg-track", size === "sm" ? "h-[6px]" : "h-[10px]", className)}
    >
      <span
        className="block h-full rounded-pill"
        style={{ width: `${clamped}%`, background: color ?? scoreColor(clamped) }}
      />
    </span>
  );
}
