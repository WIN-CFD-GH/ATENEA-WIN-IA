"use client";

import { ArrowLeft, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

import { useRole } from "@/components/auth/role-context";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PermissionKey } from "@/lib/auth/roles";

type RoleGuardProps = {
  permission: PermissionKey;
  children: ReactNode;
};

/**
 * Protege rutas nuevas por perfil sin alterar las rutas existentes del demo.
 */
export function RoleGuard({ permission, children }: RoleGuardProps) {
  const { can, roleDef } = useRole();

  if (!can(permission)) {
    return (
      <Card
        eyebrow="Acceso restringido"
        title="Sección no disponible para tu perfil"
        description={`Tu perfil actual (${roleDef.modeLabel}) no tiene permisos para acceder a este módulo. Si necesitas acceso, solicítalo a un administrador.`}
        action={<ShieldAlert aria-hidden="true" className="size-6 text-win-orange-deep" />}
      >
        <div className="pt-sm">
          <ButtonLink
            href="/"
            variant="secondary"
            size="sm"
            icon={<ArrowLeft aria-hidden="true" className="size-4" />}
          >
            Volver al inicio
          </ButtonLink>
        </div>
      </Card>
    );
  }

  return <>{children}</>;
}
