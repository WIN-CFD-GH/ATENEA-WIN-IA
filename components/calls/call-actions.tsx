import { Drama } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";

/** The hand-off from a call into the trainer as a practice scenario. */
export function CallActions({ callId }: { callId: string }) {
  return (
    <div className="flex flex-wrap items-center gap-sm">
      <ButtonLink href={`/entrenador?desde=${callId}#generar`} icon={<Drama aria-hidden="true" className="size-4" />}>
        Crear escenario de práctica desde esta llamada
      </ButtonLink>
    </div>
  );
}
