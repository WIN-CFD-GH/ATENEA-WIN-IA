"use client";

import type { ReactNode } from "react";

import { useRole } from "@/components/auth/role-context";

type AcademyRoleShellProps = {
  /** Vista limpia enfocada únicamente en selección de escenario para Modo Asesor. */
  advisorView: ReactNode;
  /** Vista completa operativa para Supervisor y Administrador. */
  staffView: ReactNode;
};

/**
 * Separa la experiencia del Asesor (sin protocolos, rúbricas ni tablas internas)
 * de la vista operativa completa para Supervisor y Administrador.
 */
export function AcademyRoleShell({ advisorView, staffView }: AcademyRoleShellProps) {
  const { role } = useRole();
  return <>{role === "asesor" ? advisorView : staffView}</>;
}
