"use client";

import { cn } from "@/lib/utils";

export type SegmentedOption<T extends string> = { value: T; label: string; count?: number };

export type SegmentedProps<T extends string> = {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** A row of pill toggles: one choice out of a few (filters, tabs). */
export function Segmented<T extends string>({ label, options, value, onChange, className }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex flex-wrap items-center gap-2xs", className)}>
      <span className="pr-2xs text-micro font-medium uppercase tracking-eyebrow text-ink-muted">{label}</span>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-(--control-xs) cursor-pointer items-center gap-2xs rounded-pill border px-md text-meta font-medium",
              "transition-colors duration-(--motion-fast) ease-out",
              selected
                ? "border-win-orange bg-win-orange text-white"
                : "border-line-strong bg-white/70 text-ink hover:bg-white",
            )}
          >
            {option.label}
            {option.count === undefined ? null : (
              <span className={cn("tabular-nums", selected ? "text-white/85" : "text-ink-muted")}>{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
