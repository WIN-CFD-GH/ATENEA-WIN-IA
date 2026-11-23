import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** The light glass every content block stands on (WIN `GLASS_CARD` recipe). */
export const GLASS =
  "rounded-card border border-glass-edge bg-glass-surface shadow-surface [backdrop-filter:var(--glass-blur-surface)]";

export type CardTone = "glass" | "focal" | "dark";

const TONES: Record<CardTone, string> = {
  glass: GLASS,
  focal: "rounded-card bg-tile-focal shadow-tile inset-shadow-focal",
  dark: "rounded-card bg-glass-dark-card text-ink-on-dark shadow-surface [backdrop-filter:var(--glass-blur-surface)]",
};

export type CardProps = Omit<ComponentProps<"section">, "title"> & {
  title?: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  /** Drawn at the header's right: a chip, a link, a button. */
  action?: ReactNode;
  tone?: CardTone;
  /** Removes the body padding, for tables that run edge to edge. */
  flush?: boolean;
};

/** Presentational: a titled glass block. */
export function Card({
  title,
  eyebrow,
  description,
  action,
  tone = "glass",
  flush = false,
  className,
  children,
  ...props
}: CardProps) {
  const hasHeader = title !== undefined || eyebrow !== undefined || action !== undefined;
  return (
    <section className={cn("flex min-w-0 flex-col", TONES[tone], className)} {...props}>
      {hasHeader ? (
        <header className={cn("flex flex-wrap items-start justify-between gap-md px-2xl pt-xl", flush && "pb-md")}>
          <div className="flex min-w-0 flex-col gap-3xs">
            {eyebrow === undefined ? null : (
              <p
                className={cn(
                  "text-micro font-medium uppercase tracking-eyebrow",
                  tone === "dark" ? "text-ink-on-dark-muted" : "text-win-orange-deep",
                )}
              >
                {eyebrow}
              </p>
            )}
            {title === undefined ? null : (
              <h2 className={cn("text-h3", tone === "dark" && "text-ink-on-dark")}>{title}</h2>
            )}
            {description === undefined ? null : (
              <p className={cn("max-w-(--measure-prose) text-meta", tone === "dark" ? "text-ink-on-dark-muted" : "text-ink-muted")}>
                {description}
              </p>
            )}
          </div>
          {action === undefined ? null : <div className="flex shrink-0 items-center gap-xs">{action}</div>}
        </header>
      ) : null}
      <div className={cn("flex min-w-0 flex-1 flex-col gap-lg", flush ? "" : "px-2xl pb-2xl", flush || hasHeader ? "" : "pt-2xl", !flush && hasHeader && "pt-lg")}>
        {children}
      </div>
    </section>
  );
}
