import { cn } from "@/lib/utils";

export type Column = {
  key: string;
  label: string;
  value: number;
  valueLabel: string;
  color?: string;
  highlight?: boolean;
};

export type ColumnChartProps = {
  label: string;
  columns: readonly Column[];
  max?: number;
  height?: number;
  className?: string;
};

/**
 * Presentational: vertical columns with the value on top and the label under
 * the baseline. Highlighted columns keep the brand orange; the rest go muted.
 */
export function ColumnChart({ label, columns, max, height = 180, className }: ColumnChartProps) {
  const top = max ?? (Math.max(0, ...columns.map((column) => column.value)) || 1);
  return (
    <ul aria-label={label} className={cn("m-0 flex list-none items-end gap-xs p-0", className)} style={{ height: height + 40 }}>
      {columns.map((column) => {
        const barHeight = Math.max(2, (column.value / top) * height);
        return (
          <li
            key={column.key}
            aria-label={`${column.label}: ${column.valueLabel}`}
            className="flex min-w-0 flex-1 flex-col items-center justify-end gap-3xs"
          >
            <span className="text-micro font-medium tabular-nums text-ink">{column.valueLabel}</span>
            <span
              aria-hidden="true"
              className="block w-full max-w-[56px] rounded-t-[4px]"
              style={{
                height: barHeight,
                background: column.color ?? (column.highlight ? "var(--win-orange)" : "var(--viz-muted)"),
              }}
            />
            <span className="w-full truncate border-t border-viz-axis pt-3xs text-center text-micro text-ink-muted">
              {column.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
