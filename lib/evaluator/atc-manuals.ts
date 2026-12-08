import "server-only";

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const MANUALS_ROOT = resolve(process.cwd(), "conocimiento", "atc", "manuales-procesos");
const MAX_PROCESS_CHARS = 18_000;
const MAX_CROSS_CHARS = 6_000;
const READABLE_EXT = /\.(md|txt)$/i;

/** Mapeo explícito para carpetas con tildes o espacios creadas por el usuario. */
const FOLDER_ALIASES: Record<string, readonly string[]> = {
  "soporte-tecnico": ["soporte técnico", "soporte tecnico", "soporte-tecnico"],
  "cross-selling": ["cross selling", "cross-selling"],
};

function normalizeFolder(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[\s_]+/g, "-");
}

function resolveScenarioDir(scenarioId: string): string | null {
  if (!existsSync(MANUALS_ROOT)) return null;
  const candidates = FOLDER_ALIASES[scenarioId] ?? [scenarioId];
  for (const name of candidates) {
    const direct = join(MANUALS_ROOT, name);
    if (existsSync(direct)) return direct;
  }
  const targetNorm = normalizeFolder(scenarioId);
  const dirs = readdirSync(MANUALS_ROOT, { withFileTypes: true }).filter((d) => d.isDirectory());
  const match = dirs.find((d) => normalizeFolder(d.name) === targetNorm);
  return match ? join(MANUALS_ROOT, match.name) : null;
}

function readFolderTexts(dirPath: string): string[] {
  if (!existsSync(dirPath)) return [];
  const entries = readdirSync(dirPath, { withFileTypes: true });
  const chunks: string[] = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (entry.name.toLowerCase() === "readme.md") continue;
    if (!READABLE_EXT.test(entry.name)) continue;
    try {
      const content = readFileSync(join(dirPath, entry.name), "utf8").trim();
      if (content !== "") chunks.push(`### ${entry.name}\n${content}`);
    } catch {
      // skip unreadable files
    }
  }
  return chunks;
}

/**
 * Carga los manuales `.md` / `.txt` de la casuística (`scenarioId`) más los
 * manuales generales en la raíz de `manuales-procesos/`.
 */
export function loadAtcProcessManuals(scenarioId: string): string {
  const safeId = scenarioId.replace(/[^a-z0-9-]/gi, "");
  const scenarioDir = resolveScenarioDir(safeId);
  const parts = [
    ...(scenarioDir === null ? [] : readFolderTexts(scenarioDir)),
    ...readFolderTexts(MANUALS_ROOT),
  ];
  if (parts.length === 0) return "";
  const combined = parts.join("\n\n");
  return combined.length > MAX_PROCESS_CHARS ? `${combined.slice(0, MAX_PROCESS_CHARS)}\n…[manual truncado]` : combined;
}

/**
 * Carga el manual de Cross Selling (`cross selling/`) para cruzarlo con la
 * Pauta de Calidad ATC cuando el asesor brindó solución en la llamada.
 */
export function loadAtcCrossSellingManual(): string {
  const crossDir = resolveScenarioDir("cross-selling");
  if (crossDir === null) return "";
  const parts = readFolderTexts(crossDir);
  if (parts.length === 0) return "";
  const combined = parts.join("\n\n");
  return combined.length > MAX_CROSS_CHARS ? `${combined.slice(0, MAX_CROSS_CHARS)}\n…[manual truncado]` : combined;
}
