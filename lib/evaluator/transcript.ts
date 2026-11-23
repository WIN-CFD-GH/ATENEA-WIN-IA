import type { EvaluatorRole, EvaluatorTurn } from "./types";

/**
 * Parses a pasted transcript: one turn per line, prefixed "Asesor:" or
 * "Cliente:" (case and accents ignored; "A:"/"C:" also accepted). Lines with
 * no prefix continue the previous turn.
 */

export type ParsedTranscript = { ok: true; turns: EvaluatorTurn[] } | { ok: false; message: string };

const PREFIX = /^\s*(asesor(?:a)?|vendedor(?:a)?|agente|cliente|prospecto|a|c)\s*[:\-–—]\s*/i;

function roleOf(label: string): EvaluatorRole {
  const value = label.toLowerCase();
  return value === "cliente" || value === "prospecto" || value === "c" ? "customer" : "advisor";
}

export function parseTranscript(raw: string): ParsedTranscript {
  const turns: EvaluatorTurn[] = [];
  const lines = raw.split(/\r?\n/);
  for (const [index, line] of lines.entries()) {
    if (line.trim() === "") continue;
    const match = PREFIX.exec(line);
    if (match?.[1] !== undefined) {
      turns.push({ role: roleOf(match[1]), text: line.slice(match[0].length).trim() });
      continue;
    }
    const last = turns.at(-1);
    if (last === undefined) {
      return { ok: false, message: `La línea ${index + 1} no empieza con «Asesor:» ni «Cliente:».` };
    }
    last.text = `${last.text} ${line.trim()}`.trim();
  }
  const withText = turns.filter((turn) => turn.text !== "");
  if (withText.length < 2) return { ok: false, message: "Pega al menos dos turnos: uno del asesor y uno del cliente." };
  if (!withText.some((turn) => turn.role === "advisor")) return { ok: false, message: "Falta al menos un turno del asesor." };
  return { ok: true, turns: withText };
}
