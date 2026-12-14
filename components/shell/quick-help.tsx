"use client";

import { HelpCircle, X } from "lucide-react";
import { useEffect, useState } from "react";

import { useRole } from "@/components/auth/role-context";
import type { RoleId } from "@/lib/auth/roles";

type HelpSection = {
  title: string;
  body: string;
};

const HELP_BY_ROLE: Record<RoleId, { heading: string; intro: string; sections: readonly HelpSection[] }> = {
  asesor: {
    heading: "Guía rápida · Asesor",
    intro: "Todo lo que necesitas para practicar y mejorar tus evaluaciones en ATENEA.",
    sections: [
      {
        title: "Modo Entrenamiento vs. Modo Examen",
        body: "En Modo Entrenamiento recibes guías y coaching en vivo para practicar sin presión. El Modo Examen solo se habilita cuando tienes una evaluación oficial asignada.",
      },
      {
        title: "Niveles de hostilidad ATC",
        body: "Los escenarios varían de tranquilo a altamente molesto para que entrenes empatía, contención emocional y manejo de objeciones antes de atender llamadas reales.",
      },
      {
        title: "Mis Reportes",
        body: "Revisa tu puntaje ponderado por criterio (meta sugerida: 85/100) y enfócate primero en tus oportunidades de mejora detectadas.",
      },
    ],
  },
  supervisor: {
    heading: "Guía rápida · Supervisor",
    intro: "Atajos y criterios clave para dar seguimiento efectivo a tu equipo.",
    sections: [
      {
        title: "Priorización por brecha",
        body: "La tabla de Asignaciones recomienda automáticamente el escenario que refuerza el criterio más bajo de cada asesor.",
      },
      {
        title: "Búsqueda y copia rápida",
        body: "Filtra por criterio o busca por nombre/escenario, y usa 'Copiar resumen' para compartir el plan de refuerzo por correo o chat.",
      },
      {
        title: "Coaching y Ranking",
        body: "Compara resultados reales vs. prácticas simuladas en Coaching para validar el impacto del entrenamiento semanal.",
      },
    ],
  },
  administrador: {
    heading: "Guía rápida · Administrador",
    intro: "Referencia operativa para gestionar academias, usuarios y evaluaciones.",
    sections: [
      {
        title: "Panel de Usuarios en pestañas",
        body: "Usa las pestañas Usuarios y Academias, Evaluaciones y Exámenes, y Roles y Permisos para navegar sin saturar la pantalla.",
      },
      {
        title: "Personas IA y Escenarios",
        body: "Puedes editar, duplicar o versionar escenarios existentes. Al desactivar un elemento activo el sistema pedirá confirmación para evitar cortes accidentales.",
      },
      {
        title: "Acceso a las tres vistas",
        body: "Como administrador puedes validar simuladores, reportes de calidad y permisos desde un único perfil corporativo.",
      },
    ],
  },
};

export function QuickHelpButton() {
  const { role } = useRole();
  const [open, setOpen] = useState(false);
  const content = HELP_BY_ROLE[role];

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex h-(--control-sm) cursor-pointer items-center gap-2xs rounded-pill border border-line bg-surface px-md text-meta font-medium text-ink shadow-sm transition-colors hover:border-win-orange/60 hover:text-win-orange-deep"
      >
        <HelpCircle aria-hidden="true" className="size-4 text-win-orange" />
        <span>Ayuda</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-help-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-md"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[540px] rounded-card border border-line bg-surface p-xl shadow-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-md border-b border-line pb-md">
              <div>
                <p className="text-eyebrow font-medium uppercase tracking-eyebrow text-win-orange">
                  Centro de ayuda contextual
                </p>
                <h2 id="quick-help-title" className="mt-3xs text-h3 text-ink">
                  {content.heading}
                </h2>
                <p className="mt-2xs text-meta text-ink-muted">{content.intro}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar ayuda"
                className="cursor-pointer rounded-full p-2xs text-ink-muted transition-colors hover:bg-tint-neutral-bg hover:text-ink"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            <div className="mt-md flex flex-col gap-md">
              {content.sections.map((section) => (
                <div
                  key={section.title}
                  className="rounded-lg border border-line bg-tint-neutral-bg/50 p-md"
                >
                  <h3 className="text-body font-semibold text-ink">{section.title}</h3>
                  <p className="mt-3xs text-meta text-ink-muted">{section.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-lg flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-(--control-sm) cursor-pointer items-center rounded-pill bg-win-orange px-lg text-meta font-medium text-white transition-colors hover:bg-win-orange-deep"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
