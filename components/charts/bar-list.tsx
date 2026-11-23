import { cn } from "@/lib/utils";

export type BarItem = {
  key: string;
  label: string;
  detail?: string;
  value: number;
  valueLabel: string;
  /** A CSS colour or `var(--…)`. */
  color?: string;
  highlight?: boolean;
};

export type BarListProps = {
  items: readonly BarItem[];
  /** The value at which a bar fills its track. Defaults to the largest value. */
  max?: number;
  /** Accessible name of the chart. */
  label: string;
  labelWidth?: string;
  className?: string;
};

/**
 * Presentational: horizontal bars, one row per item (WIN `bar-chart` recipe).
 * The label never wears the bar's colour; the value sits at the bar's end in
 * ink. Rows read as a list for assistive tech, each with its full sentence.
 */
export function BarList({ items, max, label, labelWidth = "38%", className }: BarListProps) {
  const top = max ?? (Math.max(0, ...items.map((item) => item.value)) || 1);
  return (
    <ul aria-label={label} className={cn("m-0 flex list-none flex-col gap-2xs p-0", className)}>
      {items.map((item) => {
        const width = `${Math.max(1.5, Math.min(100, (item.value / top) * 100))}%`;
        return (
          <li
            key={item.key}
            aria-label={`${item.label}: ${item.valueLabel}`}
            className={cn(
              "grid min-h-(--control-sm) items-center gap-md rounded-control px-2xs",
              item.highlight && "bg-tint-orange-bg",
            )}
            style={{ gridTemplateColumns: `minmax(0, ${labelWidth}) minmax(0, 1fr) auto` }}
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-meta text-ink">{item.label}</span>
              {item.detail === undefined ? null : <span className="truncate text-micro text-ink-muted">{item.detail}</span>}
            </span>
            <span aria-hidden="true" className="flex h-4 items-center border-l border-viz-axis">
              <span
                className="block h-4 rounded-r-[4px]"
                style={{ width, background: item.color ?? "var(--viz-2)" }}
              />
            </span>
            <span className="text-right text-meta font-medium tabular-nums text-ink">{item.valueLabel}</span>
          </li>
        );
      })}
    </ul>
  );
}
