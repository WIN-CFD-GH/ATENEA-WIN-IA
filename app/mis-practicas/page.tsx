import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { MisPracticasView } from "@/components/learning/mis-practicas-view";
import {
  getAtcSimulationScenarios,
  getCommercialSimulationScenarios,
} from "@/lib/domain/simulation-scenarios";

export const metadata: Metadata = {
  title: "Mis Prácticas",
};

export default function MisPracticasPage() {
  const commercialScenarios = getCommercialSimulationScenarios().slice(0, 3);
  const atcScenarios = getAtcSimulationScenarios().slice(0, 3);

  return (
    <RoleGuard permission="view:mis-practicas">
      <MisPracticasView
        commercialScenarios={commercialScenarios}
        atcScenarios={atcScenarios}
      />
    </RoleGuard>
  );
}
