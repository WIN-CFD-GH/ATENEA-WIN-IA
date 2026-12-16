import { CheckCircle2, KeyRound, Plug, ShieldCheck, XCircle } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Integraciones · Administrador",
};

type EnvCheck = {
  name: string;
  required: boolean;
  present: boolean;
};

type IntegrationStatus = {
  name: string;
  purpose: string;
  route: string;
  badgeTone: BadgeTone;
  statusLabel: string;
  envChecks: EnvCheck[];
};

function hasServerEnv(name: string): boolean {
  const value = process.env[name];
  return typeof value === "string" && value.trim().length > 0;
}

function buildIntegrationChecks(): IntegrationStatus[] {
  const elevenLabsConfigured = hasServerEnv("ELEVENLABS_API_KEY");
  const openRouterConfigured = hasServerEnv("OPENROUTER_API_KEY");
  const openRouterModelConfigured = hasServerEnv("OPENROUTER_MODEL");
  const openAiConfigured = hasServerEnv("OPENAI_API_KEY");
  const coachModelConfigured = hasServerEnv("COACH_LINE_MODEL");

  const supabaseUrlConfigured = hasServerEnv("NEXT_PUBLIC_SUPABASE_URL");
  const supabaseAnonConfigured = hasServerEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const supabaseServiceConfigured = hasServerEnv("SUPABASE_SERVICE_ROLE_KEY");

  const supabaseAllPresent = supabaseUrlConfigured && supabaseAnonConfigured && supabaseServiceConfigured;
  const supabaseAnyPresent = supabaseUrlConfigured || supabaseAnonConfigured || supabaseServiceConfigured;

  return [
    {
      name: "ElevenLabs Conversational AI",
      purpose: "Voz en tiempo real para simuladores Comercial y ATC",
      route: "/api/voice/*",
      badgeTone: elevenLabsConfigured ? "ready" : "failed",
      statusLabel: elevenLabsConfigured ? "Configurado" : "No configurado",
      envChecks: [{ name: "ELEVENLABS_API_KEY", required: true, present: elevenLabsConfigured }],
    },
    {
      name: "OpenRouter / LLM Evaluador",
      purpose: "Evaluación automática de transcripciones contra rúbrica",
      route: "/api/evaluate*",
      badgeTone: openRouterConfigured ? "ready" : "failed",
      statusLabel: openRouterConfigured ? "Configurado" : "No configurado",
      envChecks: [
        { name: "OPENROUTER_API_KEY", required: true, present: openRouterConfigured },
        { name: "OPENROUTER_MODEL", required: false, present: openRouterModelConfigured },
      ],
    },
    {
      name: "OpenAI Coach en Vivo",
      purpose: "Sugerencias contextuales durante la llamada",
      route: "/api/coach*",
      badgeTone: openAiConfigured ? "ready" : "failed",
      statusLabel: openAiConfigured ? "Configurado" : "No configurado",
      envChecks: [
        { name: "OPENAI_API_KEY", required: true, present: openAiConfigured },
        { name: "COACH_LINE_MODEL", required: false, present: coachModelConfigured },
      ],
    },
    {
      name: "Supabase (DB, Auth y Storage)",
      purpose: "Persistencia de usuarios, sesiones, certificaciones y conocimiento",
      route: "lib/supabase/*",
      badgeTone: supabaseAllPresent ? "ready" : supabaseAnyPresent ? "progress" : "failed",
      statusLabel: supabaseAllPresent ? "Configurado" : supabaseAnyPresent ? "Parcial" : "No configurado",
      envChecks: [
        { name: "NEXT_PUBLIC_SUPABASE_URL", required: true, present: supabaseUrlConfigured },
        { name: "NEXT_PUBLIC_SUPABASE_ANON_KEY", required: true, present: supabaseAnonConfigured },
        { name: "SUPABASE_SERVICE_ROLE_KEY", required: true, present: supabaseServiceConfigured },
      ],
    },
    {
      name: "LiveKit Client",
      purpose: "Transporte WebRTC para sesiones de voz en el navegador",
      route: "SDK cliente",
      badgeTone: "info",
      statusLabel: "SDK integrado",
      envChecks: [],
    },
  ];
}

export default function AdminIntegracionesPage() {
  const integrations = buildIntegrationChecks();
  const envBacked = integrations.filter((item) => item.envChecks.length > 0);
  const readyCount = envBacked.filter((item) => item.badgeTone === "ready").length;
  const allChecks = integrations.flatMap((item) => item.envChecks);
  const requiredChecks = allChecks.filter((check) => check.required);
  const requiredPresent = requiredChecks.filter((check) => check.present).length;
  const authEnforced = process.env.SUPABASE_AUTH_ENFORCED === "true";

  return (
    <RoleGuard permission="view:integraciones">
      <PageHeader
        eyebrow="Vista Administrador · Administración"
        title="Integraciones"
        description="Disponibilidad real de variables de entorno en el servidor sin exponer valores secretos."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      <Notice tone="info" title="Verificación segura de entorno">
        Esta vista solo comprueba en tiempo de ejecución si cada variable existe y no está vacía en el servidor; nunca expone claves, tokens ni URLs privadas.
      </Notice>

      <section
        aria-label="Resumen de integraciones"
        className="mt-xl grid grid-cols-3 gap-md max-[900px]:grid-cols-1"
      >
        <StatCard
          label="Servicios con entorno completo"
          value={`${readyCount}/${envBacked.length}`}
          detail="ElevenLabs, OpenRouter, OpenAI y Supabase"
          icon={<Plug aria-hidden="true" />}
        />
        <StatCard
          label="Variables requeridas activas"
          value={`${requiredPresent}/${requiredChecks.length}`}
          detail="Detectadas en process.env del servidor"
          icon={<KeyRound aria-hidden="true" />}
        />
        <StatCard
          label="Autenticación API estricta"
          value={authEnforced ? "Activa" : "Flexible"}
          detail="Variable SUPABASE_AUTH_ENFORCED"
          icon={<ShieldCheck aria-hidden="true" />}
        />
      </section>

      <Card
        className="mt-xl"
        eyebrow="Conectores"
        title="Estado real de servicios"
        action={<Plug aria-hidden="true" className="size-5 text-win-orange-deep" />}
        flush
      >
        <div className={TABLE.wrap}>
          <table className={cn(TABLE.table, "min-w-[680px]")}>
            <thead>
              <tr className={TABLE.headRow}>
                <th className={TABLE.th}>Servicio</th>
                <th className={TABLE.th}>Función</th>
                <th className={TABLE.th}>Endpoint / Capa</th>
                <th className={TABLE.th}>Variables verificadas</th>
                <th className={TABLE.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {integrations.map((item) => (
                <tr key={item.name} className={TABLE.row}>
                  <td className={cn(TABLE.td, "font-medium text-ink")}>{item.name}</td>
                  <td className={cn(TABLE.td, "text-ink-muted")}>{item.purpose}</td>
                  <td className={cn(TABLE.td, "font-mono text-meta text-ink-muted")}>{item.route}</td>
                  <td className={TABLE.td}>
                    {item.envChecks.length === 0 ? (
                      <span className="text-meta text-ink-muted">Sin secretos requeridos</span>
                    ) : (
                      <div className="flex flex-col gap-3xs">
                        {item.envChecks.map((env) => (
                          <span
                            key={env.name}
                            className="inline-flex items-center gap-3xs font-mono text-micro text-ink"
                          >
                            {env.present ? (
                              <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-tint-ready-ink" />
                            ) : (
                              <XCircle
                                aria-hidden="true"
                                className={cn(
                                  "size-3.5 shrink-0",
                                  env.required ? "text-tint-failed-ink" : "text-ink-muted",
                                )}
                              />
                            )}
                            <span>{env.name}</span>
                            {!env.required ? (
                              <span className="font-body text-ink-muted">(opcional)</span>
                            ) : null}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className={TABLE.td}>
                    <Badge tone={item.badgeTone}>{item.statusLabel}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </RoleGuard>
  );
}
