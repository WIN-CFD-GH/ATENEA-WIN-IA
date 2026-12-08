import type { Metadata } from "next";

import { ProfileEditor } from "@/components/auth/profile-editor";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Mi Perfil",
  description:
    "Consulta y actualiza tus datos corporativos en ATENEA — Plataforma de Entrenamiento y Evaluación WIN.",
};

export default function PerfilPage() {
  return (
    <>
      <PageHeader
        eyebrow="Cuenta corporativa"
        title="Mi Perfil"
        description="Consulta y edita tus datos personales, documento de identidad, cargo y equipo."
      />
      <ProfileEditor />
    </>
  );
}
