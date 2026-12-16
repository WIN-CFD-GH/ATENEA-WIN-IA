/**
 * Modelo de Rutas de Aprendizaje, Certificaciones y Modos de Práctica (Prioridad 2 — RFC-0025).
 * Diseñado para escalar a futuras academias (Fidelizaciones, Reclamos, Atención Tecnológica).
 */

import type { AcademySlug } from "@/lib/domain/academies";

export type AcademyId = AcademySlug;

export type PracticeMode = "training" | "exam";

export type LearningModuleStatus = "completed" | "in_progress" | "pending";

export type LearningModule = {
  id: string;
  title: string;
  description: string;
  status: LearningModuleStatus;
  /** Ruta de práctica o evaluación asociada. */
  href: string;
  isCertificationGate?: boolean;
};

export type LearningPath = {
  id: string;
  academy: AcademyId;
  academyLabel: string;
  level: string;
  title: string;
  description: string;
  modules: readonly LearningModule[];
};

export type CertificationStatus = "Pendiente" | "En curso" | "Aprobada" | "Vencida";

export type CertificationRecord = {
  id: string;
  name: string;
  academy: AcademyId;
  academyLabel: string;
  level: string;
  date: string;
  status: CertificationStatus;
  score?: number;
  advisorId?: string;
  advisorName?: string;
};

export type AcademyProgressSummary = {
  academy: AcademyId;
  academyLabel: string;
  totalModules: number;
  completedModules: number;
  pendingModules: number;
  /** Porcentaje normalizado al hito visual más cercano (0, 25, 50, 75, 100) o exacto. */
  percent: number;
  milestonePercent: 0 | 25 | 50 | 75 | 100;
  obtainedCertifications: number;
};

export function snapToMilestonePercent(percent: number): 0 | 25 | 50 | 75 | 100 {
  if (percent >= 90) return 100;
  if (percent >= 65) return 75;
  if (percent >= 40) return 50;
  if (percent >= 15) return 25;
  return 0;
}

export function computeAcademyProgress(
  academy: AcademyId,
  academyLabel: string,
  paths: readonly LearningPath[],
  certifications: readonly CertificationRecord[],
): AcademyProgressSummary {
  const academyPaths = paths.filter((p) => p.academy === academy);
  const allModules = academyPaths.flatMap((p) => p.modules);
  const totalModules = allModules.length;
  const completedModules = allModules.filter((m) => m.status === "completed").length;
  const pendingModules = totalModules - completedModules;
  const rawPercent = totalModules === 0 ? 0 : Math.round((completedModules / totalModules) * 100);
  const obtainedCertifications = certifications.filter(
    (c) => c.academy === academy && c.status === "Aprobada",
  ).length;

  return {
    academy,
    academyLabel,
    totalModules,
    completedModules,
    pendingModules,
    percent: rawPercent,
    milestonePercent: snapToMilestonePercent(rawPercent),
    obtainedCertifications,
  };
}
