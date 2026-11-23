/**
 * The table recipe every list in the demo shares. Strings, not components, so a
 * server page and a client filterable table write the same markup.
 */
export const TABLE = {
  wrap: "w-full overflow-x-auto",
  table: "w-full min-w-[720px] text-left text-meta",
  headRow: "border-b border-line",
  th: "px-md py-sm text-micro font-medium uppercase tracking-eyebrow text-ink-muted first:pl-2xl last:pr-2xl",
  row: "border-b border-line-hair last:border-b-0 transition-colors duration-(--motion-fast) hover:bg-white/60",
  td: "px-md py-sm align-middle first:pl-2xl last:pr-2xl",
  num: "text-right tabular-nums",
} as const;
