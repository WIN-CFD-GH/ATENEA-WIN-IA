import { normalizeAcademySlug, type AcademySlug } from "@/lib/domain/academies";
import type { LearningModule, LearningModuleStatus } from "@/lib/domain/learning-paths";

export type LearningAssignmentStatus = "assigned" | "in_progress" | "completed" | "inactive";

export type ModuleProgressEntry = {
  status: LearningModuleStatus;
  completedAt: string | null;
};

export type LearningPathCatalogItem = {
  id: string;
  academy: AcademySlug;
  academy_label: string;
  level: string;
  title: string;
  description: string;
  modules: LearningModule[];
  is_active: boolean;
};

export type LearningPathAssignmentView = {
  id: string;
  learning_path_id: string;
  path_title: string;
  path_level: string;
  path_description: string;
  academy: AcademySlug;
  academy_label: string;
  advisor_id: string;
  auth_user_id: string | null;
  advisor_name: string;
  advisor_email: string;
  team: string;
  team_id: string | null;
  modules: Array<LearningModule & { status: LearningModuleStatus; completedAt: string | null }>;
  completed_count: number;
  total_count: number;
  progress_percent: number;
  status: LearningAssignmentStatus;
  due_at: string | null;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type LearningPathAdvisorOption = {
  id: string;
  auth_user_id: string;
  name: string;
  correo: string;
  equipo: string;
  team_id: string | null;
  academia_principal: AcademySlug;
  academias_habilitadas: AcademySlug[];
};

export function parseLearningModules(raw: unknown): LearningModule[] {
  if (!Array.isArray(raw)) return [];
  const items: LearningModule[] = [];
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) continue;
    const r = entry as Record<string, unknown>;
    if (typeof r.id !== "string" || typeof r.title !== "string") continue;
    items.push({
      id: r.id,
      title: r.title,
      description: typeof r.description === "string" ? r.description : "",
      status:
        r.status === "completed" || r.status === "in_progress" ? r.status : "pending",
      href: typeof r.href === "string" ? r.href : "/",
      isCertificationGate: Boolean(r.isCertificationGate),
    });
  }
  return items;
}

export function normalizeModuleStatuses(
  raw: unknown,
): Record<string, ModuleProgressEntry> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const result: Record<string, ModuleProgressEntry> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (value === "completed" || value === "in_progress" || value === "pending") {
      result[key] = { status: value, completedAt: null };
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      const obj = value as Record<string, unknown>;
      const status: LearningModuleStatus =
        obj.status === "completed" || obj.status === "in_progress"
          ? obj.status
          : "pending";
      const completedAt =
        typeof obj.completedAt === "string" && obj.completedAt.trim().length > 0
          ? obj.completedAt
          : null;
      result[key] = { status, completedAt };
    }
  }
  return result;
}

export function computeAssignmentProgress(
  modules: readonly LearningModule[],
  rawStatuses: unknown,
  currentStatus?: string | null,
  existingCompletedAt?: string | null,
): {
  resolvedModules: Array<LearningModule & { status: LearningModuleStatus; completedAt: string | null }>;
  normalizedStatuses: Record<string, ModuleProgressEntry>;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  derivedStatus: LearningAssignmentStatus;
  completedAt: string | null;
} {
  const normalizedStatuses = normalizeModuleStatuses(rawStatuses);
  const resolvedModules = modules.map((mod) => {
    const entry = normalizedStatuses[mod.id];
    const status: LearningModuleStatus = entry?.status ?? "pending";
    const completedAt = status === "completed" ? (entry?.completedAt ?? null) : null;
    return { ...mod, status, completedAt };
  });

  const totalCount = resolvedModules.length;
  const completedCount = resolvedModules.filter((m) => m.status === "completed").length;
  const inProgressCount = resolvedModules.filter((m) => m.status === "in_progress").length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  let derivedStatus: LearningAssignmentStatus;
  if (currentStatus === "inactive") {
    derivedStatus = "inactive";
  } else if (totalCount > 0 && completedCount === totalCount) {
    derivedStatus = "completed";
  } else if (completedCount > 0 || inProgressCount > 0) {
    derivedStatus = "in_progress";
  } else {
    derivedStatus = "assigned";
  }

  const completedAt =
    derivedStatus === "completed"
      ? (existingCompletedAt ?? new Date().toISOString())
      : null;

  return {
    resolvedModules,
    normalizedStatuses,
    completedCount,
    totalCount,
    progressPercent,
    derivedStatus,
    completedAt,
  };
}

export function resolveAssignmentAcademy(rawAcademy: unknown, pathAcademy: unknown): AcademySlug {
  return normalizeAcademySlug(rawAcademy) ?? normalizeAcademySlug(pathAcademy) ?? "atc";
}
