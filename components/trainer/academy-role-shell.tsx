"use client";

import type { ReactNode } from "react";

import { useRole } from "@/components/auth/role-context";
import { AcademyGate } from "@/components/shared/academy-filter";
import type { AcademyId } from "@/lib/auth/academies";

type AcademyRoleShellProps = {
  /** Academia asociada a este simulador para validar acceso cuando corresponde. */
  academy?: AcademyId;
  /** Vista limpia enfocada únicamente en selección de escenario para Modo Asesor. */
  advisorView: ReactNode;
  /** Vista completa operativa para Supervisor y Administrador. */
  staffView: ReactNode;
};

/**
 * Separa la experiencia del Asesor (sin protocolos, rúbricas ni tablas internas)
 * de la vista operativa completa para Supervisor y Administrador.
 */
export function AcademyRoleShell({
  academy,
  advisorView,
  staffView,
}: AcademyRoleShellProps) {
  const { role } = useRole();
  const content = role === "asesor" ? advisorView : staffView;

  if (academy) {
    return <AcademyGate academy={academy}>{content}</AcademyGate>;
  }

  return <>{content}</>;
}
