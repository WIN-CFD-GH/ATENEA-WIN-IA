"use client";

export function getExamAssignmentIdFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const value = params.get("examen")?.trim();
    return value && value.length > 0 ? value : null;
  } catch {
    return null;
  }
}

export async function markExamStarted(examAssignmentId: string): Promise<void> {
  try {
    await fetch("/api/evaluaciones/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start", examAssignmentId }),
    });
  } catch {
    // Non-blocking start tracking
  }
}

export async function reportExamIncident(
  examAssignmentId: string,
  incidentReason: string,
): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch("/api/evaluaciones/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "report_incident",
        examAssignmentId,
        incidentReason,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
    if (!res.ok) {
      return { ok: false, message: data.error ?? "No se pudo registrar la incidencia técnica." };
    }
    return {
      ok: true,
      message:
        data.message ??
        "Incidencia técnica registrada. Un administrador deberá autorizar el reinicio.",
    };
  } catch {
    return { ok: false, message: "Error de conexión al registrar la incidencia técnica." };
  }
}

export async function persistPracticeSession(payload: Record<string, unknown>): Promise<void> {
  try {
    await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking session persistence
  }
}
