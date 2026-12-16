import { requireAdminDatabaseAccess } from "@/lib/admin/users-auth";
import type { LearningAssignmentStatus } from "@/lib/learning/paths-types";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

const VALID_STATUSES = new Set<LearningAssignmentStatus>([
  "assigned",
  "in_progress",
  "completed",
  "inactive",
]);

export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

  const { id } = await context.params;
  if (!id || id.trim().length === 0) {
    return Response.json({ error: "ID de asignación inválido." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (payload.status !== undefined) {
    if (
      typeof payload.status !== "string" ||
      !VALID_STATUSES.has(payload.status as LearningAssignmentStatus)
    ) {
      return Response.json({ error: "Estado de asignación inválido." }, { status: 400 });
    }
    updates.status = payload.status;
    if (payload.status === "completed") {
      updates.completed_at = new Date().toISOString();
    } else if (payload.status === "assigned" || payload.status === "in_progress") {
      updates.completed_at = null;
    }
  }

  if ("due_at" in payload) {
    updates.due_at =
      typeof payload.due_at === "string" && payload.due_at.trim().length > 0
        ? payload.due_at.trim()
        : null;
  }

  if ("notes" in payload) {
    updates.notes =
      typeof payload.notes === "string" && payload.notes.trim().length > 0
        ? payload.notes.trim()
        : null;
  }

  const { db } = access;
  const { data: updated, error } = await db
    .from("learning_path_assignments")
    .update(updates)
    .eq("id", id)
    .select("id, status, due_at, notes, updated_at")
    .maybeSingle();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (!updated) {
    return Response.json({ error: "Asignación no encontrada." }, { status: 404 });
  }

  return Response.json({ assignment: updated }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request, context: RouteContext): Promise<Response> {
  const access = await requireAdminDatabaseAccess(request);
  if (!access.ok) return access.response;

  const { id } = await context.params;
  if (!id || id.trim().length === 0) {
    return Response.json({ error: "ID de asignación inválido." }, { status: 400 });
  }

  const { db } = access;
  const { data: updated, error } = await db
    .from("learning_path_assignments")
    .update({ status: "inactive", updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id, status")
    .maybeSingle();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (!updated) {
    return Response.json({ error: "Asignación no encontrada." }, { status: 404 });
  }

  return Response.json({ deactivated: true, assignment: updated }, { headers: { "Cache-Control": "no-store" } });
}
