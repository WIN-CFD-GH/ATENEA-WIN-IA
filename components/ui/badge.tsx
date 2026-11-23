import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type BadgeTone = "ready" | "progress" | "failed" | "neutral" | "note" | "info" | "orange" | "solid" | "dark";

const TONES: Record<BadgeTone, string> = {
  ready: "bg-tint-ready-bg text-tint-ready-ink",
  progress: "bg-tint-progress-bg text-tint-progress-ink",
  failed: "bg-tint-failed-bg text-tint-failed-ink",
  neutral: "bg-tint-neutral-bg text-tint-neutral-ink",
  note: "bg-tint-note-bg text-tint-note-ink",
  info: "bg-tint-info-bg text-tint-info-ink",
  orange: "bg-tint-orange-bg-strong text-tint-progress-ink",
  solid: "bg-win-orange text-white",
  dark: "bg-win-black text-white",
};

export type BadgeProps = {
  tone?: BadgeTone;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
  title?: string;
};

/** Presentational: a small solid plate with a word on it. Never glass. */
export function Badge({ tone = "neutral", icon, className, children, title }: BadgeProps) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-3xs whitespace-nowrap rounded-pill px-sm py-[2px] text-micro font-medium leading-tight",
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
