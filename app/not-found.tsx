import { ArrowLeft, SearchX } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[640px] py-3xl">
      <Card
        eyebrow="Error 404"
        title="No encontramos esta página"
        description="Es posible que el enlace haya cambiado, que no exista o que ya no esté disponible. Puedes regresar al inicio para continuar."
        action={<SearchX aria-hidden="true" className="size-6 text-win-orange-deep" />}
      >
        <div className="pt-sm">
          <ButtonLink
            href="/"
            icon={<ArrowLeft aria-hidden="true" className="size-4" />}
          >
            Volver al inicio
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
