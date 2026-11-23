export type LineSeries = {
  key: string;
  label: string;
  color: string;
  /** One value per x label; null leaves a gap. */
  values: readonly (number | null)[];
  dashed?: boolean;
};

export type LineChartProps = {
  label: string;
  xLabels: readonly string[];
  series: readonly LineSeries[];
  min?: number;
  max?: number;
  /** Format a y-axis tick. */
  formatY?: (value: number) => string;
  height?: number;
};

const W = 640;
const PAD = { top: 16, right: 16, bottom: 28, left: 40 };

/**
 * Presentational: a small multi-series line chart in SVG. Gaps (null) break the
 * line but keep the dots, so a week without practice reads as missing, not 0.
 */
export function LineChart({ label, xLabels, series, min = 0, max = 100, formatY = String, height = 220 }: LineChartProps) {
  const innerW = W - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const x = (index: number) => PAD.left + (xLabels.length <= 1 ? innerW / 2 : (index / (xLabels.length - 1)) * innerW);
  const y = (value: number) => PAD.top + innerH - ((value - min) / (max - min)) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => min + t * (max - min));

  return (
    <figure className="m-0 flex flex-col gap-sm">
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={label} className="h-auto w-full overflow-visible">
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--viz-grid)" strokeWidth={1} />
            <text x={PAD.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--ink-muted)">
              {formatY(tick)}
            </text>
          </g>
        ))}
        {xLabels.map((labelText, index) => (
          <text key={labelText} x={x(index)} y={height - 8} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">
            {labelText}
          </text>
        ))}
        {series.map((line) => {
          const segments: string[] = [];
          let current = "";
          line.values.forEach((value, index) => {
            if (value === null) {
              if (current !== "") segments.push(current);
              current = "";
              return;
            }
            current += `${current === "" ? "M" : "L"}${x(index).toFixed(1)},${y(value).toFixed(1)} `;
          });
          if (current !== "") segments.push(current);
          return (
            <g key={line.key}>
              {segments.map((d) => (
                <path
                  key={d}
                  d={d}
                  fill="none"
                  stroke={line.color}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={line.dashed ? "6 5" : undefined}
                />
              ))}
              {line.values.map((value, index) =>
                value === null ? null : (
                  <circle key={`${line.key}-${index}`} cx={x(index)} cy={y(value)} r={3.5} fill="white" stroke={line.color} strokeWidth={2}>
                    <title>{`${line.label} · ${xLabels[index]}: ${formatY(value)}`}</title>
                  </circle>
                ),
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap gap-x-lg gap-y-2xs text-micro text-ink-muted">
        {series.map((line) => (
          <span key={line.key} className="inline-flex items-center gap-2xs">
            <span aria-hidden="true" className="inline-block h-[3px] w-4 rounded-pill" style={{ background: line.color }} />
            {line.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
