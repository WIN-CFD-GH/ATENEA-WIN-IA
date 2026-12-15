import type { NextRequest } from "next/server";

import {
  formatSimulationCustomerContext,
  isAcademyAllowedForSimulationCustomers,
  pickRandomSimulationCustomer,
  toElevenLabsDynamicVariables,
} from "@/lib/supabase/simulation-customers";

export const dynamic = "force-dynamic";

/**
 * GET /api/simulation-customers/random?academy=atc
 * Devuelve un cliente real aleatorio para simulaciones de voz.
 * Excluye explícitamente la academia `comercial`.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const academy = (request.nextUrl.searchParams.get("academy") ?? "atc").trim().toLowerCase();

  if (!isAcademyAllowedForSimulationCustomers(academy)) {
    return Response.json(
      {
        customer: null,
        contextPrompt: null,
        dynamicVariables: null,
        excluded: true,
        message: "Los datos reales de clientes no aplican para la academia Comercial.",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const result = await pickRandomSimulationCustomer(academy);
  if (result.error) {
    return Response.json(
      { customer: null, contextPrompt: null, dynamicVariables: null, excluded: false, error: result.error },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!result.customer) {
    return Response.json(
      { customer: null, contextPrompt: null, dynamicVariables: null, excluded: false },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    {
      customer: result.customer,
      contextPrompt: formatSimulationCustomerContext(result.customer),
      dynamicVariables: toElevenLabsDynamicVariables(result.customer),
      excluded: false,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
