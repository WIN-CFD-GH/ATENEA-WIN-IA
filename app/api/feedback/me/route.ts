import { normalizeAcademySlug } from "@/lib/domain/academies";
import { getAuthenticatedFeedbackForCurrentUser } from "@/lib/coach/feedback-server";

export const dynamic = "force-dynamic";

/**
 * GET /api/feedback/me?academy=...
 * Devuelve la retroalimentación personalizada real del asesor autenticado
 * desde Supabase, respetando segregación por academia.
 */
export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const rawAcademy = searchParams.get("academy");
  const academy = rawAcademy ? normalizeAcademySlug(rawAcademy) ?? undefined : undefined;

  const result = await getAuthenticatedFeedbackForCurrentUser(academy);
  if (result === null) {
    return Response.json(
      { error: "No autenticado." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
