import Link from "next/link";

import type { Advisor } from "@/lib/domain/advisors";
import { RUBRIC, weightedScore } from "@/lib/domain/rubric";
import { cn } from "@/lib/utils";

/** Cell colour on the score scale, as a background with readable ink. */
function cellStyle(score: number): { background: string; color: string } {
  if (score >= 85) return { background: "#1b5e20", color: "#ffffff" };
  if (score >= 78) return { background: "#4f9a5a", color: "#ffffff" };
  if (score >= 70) return { background: "#cfe8d2", color: "#123d16" };
  if (score >= 62) return { background: "#ffe9a8", color: "#5a4300" };
  if (score >= 52) return { background: "#ffc9a3", color: "#6b2e00" };
  return { background: "#e9776b", color: "#ffffff" };
}

const LEGEND = [
  { label: "< 52", score: 40 },
  { label: "52–61", score: 55 },
  { label: "62–69", score: 65 },
  { label: "70–77", score: 72 },
  { label: "78–84", score: 80 },
  { label: "85+", score: 90 },
];

/** Presentational: advisors × rubric criteria on real calls. */
export function SkillHeatmap({ advisors }: { advisors: readonly Advisor[] }) {
  return (
    <div className="flex flex-col gap-sm">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[760px] table-fixed border-separate border-spacing-[3px] text-meta">
          <thead>
            <tr>
              <th className="w-[200px] px-sm py-xs text-left text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Asesor</th>
              {RUBRIC.map((criterion) => (
                <th key={criterion.id} className="truncate px-2xs py-xs text-center text-micro font-medium text-ink-muted" title={criterion.label}>
                  {criterion.shortLabel}
                </th>
              ))}
              <th className="px-2xs py-xs text-center text-micro font-medium uppercase tracking-eyebrow text-ink">Total</th>
            </tr>
          </thead>
          <tbody>
            {advisors.map((advisor) => {
              const total = weightedScore(advisor.realScores);
              return (
                <tr key={advisor.id}>
                  <th scope="row" className="px-sm py-2xs text-left font-normal">
                    <Link href={`/coaching/${advisor.id}`} className="whitespace-nowrap">
                      {advisor.name}
                    </Link>
                  </th>
                  {RUBRIC.map((criterion) => {
                    const score = advisor.realScores[criterion.id];
                    return (
                      <td
                        key={criterion.id}
                        className="h-9 rounded-control text-center font-medium tabular-nums"
                        style={cellStyle(score)}
                        title={`${advisor.name} · ${criterion.label}: ${score}`}
                      >
                        {score}
                      </td>
                    );
                  })}
                  <td className={cn("h-9 rounded-control text-center font-medium tabular-nums ring-2 ring-white")} style={cellStyle(total)}>
                    {total}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-xs text-micro text-ink-muted">
        <span>Escala de la rúbrica:</span>
        {LEGEND.map((item) => (
          <span key={item.label} className="inline-flex items-center gap-3xs">
            <span aria-hidden="true" className="inline-block size-3 rounded-chip" style={{ background: cellStyle(item.score).background }} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
