import {
  createAdminScenario,
  deleteAdminScenario,
  duplicateAdminScenario,
  listAdminScenarios,
  toggleAdminScenarioStatus,
  updateAdminScenario,
  versionAdminScenario,
} from "@/lib/admin/scenarios-store";
import type { AdminScenario, AdminScenarioInput } from "@/lib/domain/admin-scenarios";

/**
 * Contrato de persistencia para Escenarios (RFC-0039).
 * Desacopla UI y APIs del almacenamiento actual (JSON) para migrar a Supabase sin reescrituras.
 */
export interface ScenarioRepository {
  list(): Promise<AdminScenario[]>;
  create(input: AdminScenarioInput): Promise<AdminScenario>;
  update(id: string, input: AdminScenarioInput): Promise<AdminScenario | null>;
  toggleStatus(id: string): Promise<AdminScenario | null>;
  duplicate(id: string): Promise<AdminScenario | null>;
  version(id: string): Promise<AdminScenario | null>;
  delete(id: string): Promise<boolean>;
}

const storeScenarioRepository: ScenarioRepository = {
  async list() {
    return listAdminScenarios();
  },
  async create(input) {
    return createAdminScenario(input);
  },
  async update(id, input) {
    return updateAdminScenario(id, input);
  },
  async toggleStatus(id) {
    return toggleAdminScenarioStatus(id);
  },
  async duplicate(id) {
    return duplicateAdminScenario(id);
  },
  async version(id) {
    return versionAdminScenario(id);
  },
  async delete(id) {
    return deleteAdminScenario(id);
  },
};

export function getScenarioRepository(): ScenarioRepository {
  return storeScenarioRepository;
}
