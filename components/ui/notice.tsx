import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type NoticeTone = "info" | "note" | "insight";

const TONES: Record<NoticeTone, { box: string; icon: ReactNode }> = {
  info: {
    box: "border-tint-info-bg bg-tint-info-bg/70 text-tint-info-ink",
    icon: <Info aria-hidden="true" className="mt-[2px] size-4 shrink-0" />,
  },
  note: {
    box: "border-tint-note-line bg-tint-note-bg text-tint-note-ink",
    icon: <TriangleAlert aria-hidden="true" className="mt-[2px] size-4 shrink-0" />,
  },
  insight: {
    box: "border-tint-orange-bg-strong bg-tint-orange-bg text-tint-progress-ink",
    icon: <Lightbulb aria-hidden="true" className="mt-[2px] size-4 shrink-0" />,
  },
};

/** Presentational: a short framed note — a caveat, a method note, an insight. */
export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: NoticeTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const { box, icon } = TONES[tone];
  return (
    <div className={cn("flex gap-sm rounded-panel border px-lg py-md text-meta leading-tight", box, className)}>
      {icon}
      <div className="flex min-w-0 flex-col gap-3xs">
        {title === undefined ? null : <p className="font-medium">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
