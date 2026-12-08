import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { MisCertificacionesView } from "@/components/learning/mis-certificaciones-view";
import { getCertifications } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mis Certificaciones",
};

export default async function MisCertificacionesPage() {
  const certifications = await getCertifications();

  return (
    <RoleGuard permission="view:mis-certificaciones">
      <MisCertificacionesView initialCertifications={certifications} />
    </RoleGuard>
  );
}
