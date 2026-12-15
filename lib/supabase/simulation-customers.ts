import "server-only";

import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";

export type SimulationCustomer = {
  id: string;
  telefono: string;
  dni: string;
  nombre_completo: string;
  correo: string;
  codigo_pedido: string;
  distrito: string;
  direccion: string;
  plan: string;
  applicable_academies: string[];
};

/**
 * Academias explícitamente excluidas del pool de clientes reales de simulación.
 * Regla de negocio: Comercial no utiliza estos registros.
 */
export const EXCLUDED_CUSTOMER_ACADEMIES = new Set<string>(["comercial"]);

export function isAcademyAllowedForSimulationCustomers(academy: string): boolean {
  const normalized = academy.trim().toLowerCase();
  if (!normalized) return false;
  return !EXCLUDED_CUSTOMER_ACADEMIES.has(normalized);
}

export type SimulationCustomerDynamicVariables = {
  customer_name: string;
  customer_dni: string;
  customer_phone: string;
  customer_email: string;
  customer_order_code: string;
  customer_district: string;
  customer_address: string;
  customer_plan: string;
};

/**
 * Variables dinámicas para ElevenLabs Conversational AI.
 * Se inyectan en el prompt del sistema antes de iniciar la llamada para que
 * el agente use exclusivamente los datos reales de BD_datos de clientes.
 */
export function toElevenLabsDynamicVariables(
  customer: SimulationCustomer,
): SimulationCustomerDynamicVariables {
  return {
    customer_name: customer.nombre_completo,
    customer_dni: customer.dni,
    customer_phone: customer.telefono,
    customer_email: customer.correo,
    customer_order_code: customer.codigo_pedido,
    customer_district: customer.distrito,
    customer_address: customer.direccion,
    customer_plan: customer.plan,
  };
}

/**
 * Construye el contexto dinámico que se envía al agente de voz (Atenea)
 * para que adopte los datos del cliente y solo los entregue cuando el asesor los solicite.
 */
export function formatSimulationCustomerContext(customer: SimulationCustomer): string {
  return [
    "IDENTIDAD REAL ASIGNADA PARA ESTA SIMULACIÓN (uso confidencial durante la llamada):",
    `- Nombre completo: ${customer.nombre_completo}`,
    `- DNI: ${customer.dni}`,
    `- Teléfono de contacto: ${customer.telefono}`,
    `- Correo electrónico: ${customer.correo}`,
    `- Código de pedido: ${customer.codigo_pedido}`,
    `- Distrito: ${customer.distrito}`,
    `- Dirección de instalación: ${customer.direccion}`,
    `- Plan contratado: ${customer.plan}`,
    "",
    "INSTRUCCIONES IMPORTANTES:",
    `1. Cuando te pidan tu DNI, indica EXACTAMENTE ${customer.dni} (dígito por dígito). Nunca inventes otro DNI.`,
    "2. Responde únicamente el dato que el asesor te solicite explícitamente (ej. si solo pide tu DNI, di solo el DNI; si pide nombre completo y dirección, da solo esos dos).",
    "3. No recites todos tus datos de golpe al inicio de la llamada.",
    "4. Si el escenario ya indica un rol de tercero o una actitud/hostilidad específica, mantén esa actitud y usa estos datos cuando corresponda validar al titular.",
    "5. Si el asesor te pide un dato que no está en esta lista (ej. monto exacto del último recibo o token), mantén la coherencia del escenario actual.",
  ].join("\n");
}

export async function pickRandomSimulationCustomer(
  academy: string,
): Promise<{ customer: SimulationCustomer | null; excluded: boolean; error?: string }> {
  const normalized = academy.trim().toLowerCase();
  if (!isAcademyAllowedForSimulationCustomers(normalized)) {
    return { customer: null, excluded: true };
  }

  if (!supabaseConfigured()) {
    return { customer: null, excluded: false, error: "Supabase no está configurado." };
  }

  try {
    const client = supabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();

    const { data, error } = await client
      .from("simulation_customers")
      .select("id, telefono, dni, nombre_completo, correo, codigo_pedido, distrito, direccion, plan, applicable_academies")
      .eq("is_active", true)
      .contains("applicable_academies", [normalized]);

    if (error) {
      return { customer: null, excluded: false, error: error.message };
    }

    const list = (data ?? []) as SimulationCustomer[];
    if (list.length === 0) {
      return { customer: null, excluded: false };
    }

    const idx = Math.floor(Math.random() * list.length);
    return { customer: list[idx] ?? null, excluded: false };
  } catch (err) {
    return {
      customer: null,
      excluded: false,
      error: err instanceof Error ? err.message : "Error desconocido al obtener cliente de simulación.",
    };
  }
}
