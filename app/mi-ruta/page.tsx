import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { MiRutaView } from "@/components/learning/mi-ruta-view";

export const metadata: Metadata = {
  title: "Mi Ruta de Aprendizaje",
};

export default function MiRutaPage() {
  return (
    <RoleGuard permission="view:mi-ruta">
      <MiRutaView />
    </RoleGuard>
  );
}
