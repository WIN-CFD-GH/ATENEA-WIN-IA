import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { MisReportesView } from "@/components/learning/mis-reportes-view";

export const metadata: Metadata = {
  title: "Mis Reportes",
};

export default function MisReportesPage() {
  return (
    <RoleGuard permission="view:mis-reportes">
      <MisReportesView />
    </RoleGuard>
  );
}
