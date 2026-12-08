import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { MisCertificacionesView } from "@/components/learning/mis-certificaciones-view";

export const metadata: Metadata = {
  title: "Mis Certificaciones",
};

export default function MisCertificacionesPage() {
  return (
    <RoleGuard permission="view:mis-certificaciones">
      <MisCertificacionesView />
    </RoleGuard>
  );
}
