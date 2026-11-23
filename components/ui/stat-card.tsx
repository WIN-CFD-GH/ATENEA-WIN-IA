import { TrendingDown, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { GLASS } from "./card";

export type StatTrend = {
  label: string;
  /** Whether the movement is good news, which decides its colour. */
  good: boolean;
  direction: "up" | "down";
};

export type StatCardProps = {
  label: string;
  value: string;
  detail?: ReactNode;
  trend?: StatTrend;
  icon?: ReactNode;
  emphasis?: "default" | "hero";
  className?: string;
};

/** Presentational: one figure, its label and what it means (a stat tile). */
export function StatCard({ label, value, detail, trend, icon, emphasis = "default", className }: StatCardProps) {
  const hero = emphasis === "hero";
  return (
    <section
      aria-label={label}
      className={cn(
        "flex min-w-0 flex-col gap-2xs p-xl",
        hero ? "rounded-card bg-tile-focal shadow-tile inset-shadow-focal" : GLASS,
        className,
      )}
    >
      <div className="flex items-start justify-between gap-sm">
        <h3 className="font-body text-meta font-medium normal-case tracking-normal text-ink-muted">{label}</h3>
        {icon === undefined ? null : <span className="text-win-orange-deep [&_svg]:size-5">{icon}</span>}
      </div>
      <p className={cn("font-medium leading-none tabular-nums text-ink", hero ? "text-figure-hero" : "text-figure")}>
        {value}
      </p>
      {trend === undefined ? null : (
        <p
          className={cn(
            "inline-flex items-center gap-3xs text-meta font-medium",
            trend.good ? "text-tint-ready-ink" : "text-tint-failed-ink",
          )}
        >
          {trend.direction === "up" ? (
            <TrendingUp aria-hidden="true" className="size-4" />
          ) : (
            <TrendingDown aria-hidden="true" className="size-4" />
          )}
          {trend.label}
        </p>
      )}
      {detail === undefined ? null : <div className="text-meta text-ink-muted">{detail}</div>}
    </section>
  );
}
