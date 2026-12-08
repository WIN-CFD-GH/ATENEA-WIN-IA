import {
  createAiPersona,
  deleteAiPersona,
  duplicateAiPersona,
  listAiPersonas,
  toggleAiPersonaStatus,
  updateAiPersona,
  versionAiPersona,
} from "@/lib/admin/personas-store";
import type { AiPersona, AiPersonaInput } from "@/lib/domain/ai-personas";

/**
 * Contrato de persistencia para Personas IA (RFC-0039).
 * Desacopla UI y APIs del almacenamiento actual (JSON) para migrar a Supabase sin reescrituras.
 */
export interface PersonaRepository {
  list(): Promise<AiPersona[]>;
  create(input: AiPersonaInput): Promise<AiPersona>;
  update(id: string, input: AiPersonaInput): Promise<AiPersona | null>;
  toggleStatus(id: string): Promise<AiPersona | null>;
  duplicate(id: string): Promise<AiPersona | null>;
  version(id: string): Promise<AiPersona | null>;
  delete(id: string): Promise<boolean>;
}

const storePersonaRepository: PersonaRepository = {
  async list() {
    return listAiPersonas();
  },
  async create(input) {
    return createAiPersona(input);
  },
  async update(id, input) {
    return updateAiPersona(id, input);
  },
  async toggleStatus(id) {
    return toggleAiPersonaStatus(id);
  },
  async duplicate(id) {
    return duplicateAiPersona(id);
  },
  async version(id) {
    return versionAiPersona(id);
  },
  async delete(id) {
    return deleteAiPersona(id);
  },
};

export function getPersonaRepository(): PersonaRepository {
  return storePersonaRepository;
}
