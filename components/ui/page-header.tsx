import type { ReactNode } from "react";

export type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** Extra chips under the description (e.g. "Misma rúbrica que llamadas reales"). */
  meta?: ReactNode;
};

/** Presentational: each page's H1, its pillar eyebrow and one line of intent. */
export function PageHeader({ eyebrow, title, description, actions, meta }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-lg pb-2xl pt-md">
      <div className="flex min-w-0 max-w-[820px] flex-col gap-xs">
        <p className="text-meta font-medium uppercase tracking-eyebrow text-win-orange-deep">{eyebrow}</p>
        <h1 className="text-h1">{title}</h1>
        {description === undefined ? null : <p className="text-body-lg text-ink-muted">{description}</p>}
        {meta === undefined ? null : <div className="flex flex-wrap items-center gap-xs pt-3xs">{meta}</div>}
      </div>
      {actions === undefined ? null : <div className="flex flex-wrap items-center gap-sm">{actions}</div>}
    </div>
  );
}
