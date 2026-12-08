import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Acceso",
  description:
    "Ingreso corporativo a ATENEA — Plataforma de Entrenamiento y Evaluación WIN.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-ground px-lg py-2xl sm:px-2xl">
      <LoginForm />
    </main>
  );
}
