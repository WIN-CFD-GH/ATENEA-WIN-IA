"use client";

import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { useEffect } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error inesperado en ATENEA:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-[640px] py-3xl">
      <Card
        eyebrow="Ocurrió un inconveniente"
        title="No pudimos cargar esta sección"
        description="Hubo un problema temporal al mostrar el contenido. Puedes intentar de nuevo o regresar al inicio."
        action={<AlertTriangle aria-hidden="true" className="size-6 text-win-orange-deep" />}
      >
        <div className="flex flex-wrap gap-sm pt-sm">
          <Button
            onClick={() => reset()}
            icon={<RotateCcw aria-hidden="true" className="size-4" />}
          >
            Reintentar
          </Button>
          <ButtonLink
            href="/"
            variant="secondary"
            icon={<ArrowLeft aria-hidden="true" className="size-4" />}
          >
            Volver al inicio
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
