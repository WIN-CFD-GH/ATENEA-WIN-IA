"use client";

import { ConversationProvider, useConversation, type MessagePayload } from "@elevenlabs/react";
import { AudioLines, Clock, FileText, Headphones, LoaderCircle, Mic, MicOff, PhoneIncoming, PhoneOff, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { EvaluatingIndicator } from "@/components/evaluator/evaluation-panels";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { Notice } from "@/components/ui/notice";
import type { AtcCoachResponse } from "@/lib/coach/atc-types";
import { atcWeightedScore } from "@/lib/domain/atc-rubric";
import type { AtcScenario } from "@/lib/domain/atc-trainer";
import type { PracticeTurn } from "@/lib/domain/trainer";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  evaluationFromAtcAnalysis,
  evaluationFromAtcEvaluator,
  preliminaryAtcEvaluation,
  requestAtcEvaluation,
  type AtcPracticeEvaluation,
} from "@/lib/voice/atc-report";
import { MAX_CALL_SECONDS } from "@/lib/voice/evaluation-fields";
import { normalize } from "@/lib/voice/heuristics";
import { silenceBenignSignalLog } from "@/lib/voice/quiet-livekit";
import type { VoiceConversation, VoiceTurn } from "@/lib/voice/types";

import { AtcCoachPanel } from "./atc-coach-panel";
import { AtcLiveChecklist } from "./atc-live-checklist";
import { AtcVoiceReport } from "./atc-voice-report";
import { PracticeModeSelector, usePracticeMode } from "./practice-mode-selector";
import { useCoachingMode } from "./use-live-coach";

export type AtcVoiceSessionProps = {
  scenario: AtcScenario;
  voiceReady: boolean;
  voiceLabel?: string;
  exampleReportId?: string;
};

type BlockReason = "mic-denied" | "mic-missing" | "insecure" | "unavailable" | "busy" | "connection";

type Phase =
  | { kind: "idle" }
  | { kind: "preparing" }
  | { kind: "connecting" }
  | { kind: "live" }
  | { kind: "evaluating" }
  | { kind: "report"; evaluation: AtcPracticeEvaluation; transcript: PracticeTurn[]; durationSec: number }
  | { kind: "blocked"; reason: BlockReason; detail?: string };

type LiveTurn = VoiceTurn & { key: string };

const GREETING_WINDOW_MS = 4_000;
const POLL_MS = 3_000;
const EVALUATION_TIMEOUT_MS = 60_000;
const SURVEY_AUTO_HANGUP_MS = 2_500;

const BLOCK_COPY: Record<BlockReason, { title: string; body: string }> = {
  "mic-denied": {
    title: "No hay permiso para usar el micrófono",
    body: "Permite el micrófono para este sitio y vuelve a intentar.",
  },
  "mic-missing": {
    title: "No se detectó un micrófono",
    body: "Conecta un micrófono o audífonos con micrófono y vuelve a intentar.",
  },
  insecure: {
    title: "El navegador bloquea el micrófono en esta página",
    body: "Abre la aplicación desde localhost o https.",
  },
  unavailable: {
    title: "La práctica por voz ATC no está configurada",
    body: "Ejecuta pnpm voice:setup:atc con tu ELEVENLABS_API_KEY o revisa un reporte de ejemplo.",
  },
  busy: {
    title: "El servicio de voz está ocupado",
    body: "Se alcanzó el límite de minutos o llamadas simultáneas. Intenta en unos minutos o revisa un ejemplo.",
  },
  connection: {
    title: "No se pudo conectar la llamada entrante",
    body: "Revisa tu conexión e intenta otra vez.",
  },
};

function toPracticeTurns(turns: readonly VoiceTurn[]): PracticeTurn[] {
  return turns.map((turn) => ({ at: turn.at, speaker: turn.role, text: turn.text }));
}

export function AtcVoiceSession(props: AtcVoiceSessionProps) {
  useEffect(() => silenceBenignSignalLog(), []);
  return (
    <ConversationProvider>
      <AtcVoiceSessionInner {...props} />
    </ConversationProvider>
  );
}

function AtcVoiceSessionInner({ scenario, voiceReady, voiceLabel, exampleReportId }: AtcVoiceSessionProps) {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [turns, setTurns] = useState<LiveTurn[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [greetingCountdown, setGreetingCountdown] = useState<number>(4);
  const [greetingTimedOut, setGreetingTimedOut] = useState(false);

  // Modo coaching ATC
  const [coachingOn, setCoachingOn] = useCoachingMode();
  const [practiceMode] = usePracticeMode();
  const effectiveCoachingOn = practiceMode === "training" && coachingOn;
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachTip, setCoachTip] = useState<AtcCoachResponse | null>(null);

  const phaseRef = useRef<Phase["kind"]>("idle");
  const turnsRef = useRef<LiveTurn[]>([]);
  const startedAtRef = useRef<number | null>(null);
  const durationRef = useRef(0);
  const conversationIdRef = useRef<string | null>(null);
  const surveyClosingRef = useRef(false);
  const persistedReportRef = useRef(false);
  const transcriptEndRef = useRef<HTMLLIElement>(null);

  const setPhaseSync = useCallback((next: Phase) => {
    phaseRef.current = next.kind;
    setPhase(next);
  }, []);

  const requestCoachTip = useCallback(
    async (currentTurns: readonly LiveTurn[]) => {
      if (!coachingOn || phaseRef.current !== "live" || currentTurns.length === 0) return;
      setCoachLoading(true);
      setCoachError(null);
      try {
        const res = await fetch("/api/coach/atc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scenarioId: scenario.id,
            turns: currentTurns.map((t) => ({ role: t.role === "advisor" ? "advisor" : "customer", text: t.text })),
          }),
        });
        if (!res.ok) {
          setCoachError(res.status === 503 ? "Coaching IA aún no configurado." : "No se pudo actualizar el tip.");
          return;
        }
        const data = (await res.json()) as AtcCoachResponse | { configured?: boolean; message?: string };
        if ("configured" in data && data.configured === false) {
          setCoachError(data.message ?? "Coaching IA aún no configurado");
          return;
        }
        setCoachTip(data as AtcCoachResponse);
      } catch {
        setCoachError("Error de red en Modo coaching.");
      } finally {
        setCoachLoading(false);
      }
    },
    [coachingOn, scenario.id],
  );

  const finalizeReport = useCallback(
    async (capturedTurns: readonly VoiceTurn[], durationSec: number, conversationId: string | null) => {
      if (capturedTurns.length > 0) {
        const ai = await requestAtcEvaluation(capturedTurns, scenario.id);
        if (ai.ok) {
          setPhaseSync({
            kind: "report",
            evaluation: evaluationFromAtcEvaluator(ai.evaluation),
            transcript: toPracticeTurns(capturedTurns),
            durationSec,
          });
          return;
        }
      }

      if (conversationId !== null) {
        const deadline = Date.now() + EVALUATION_TIMEOUT_MS;
        while (Date.now() < deadline && phaseRef.current === "evaluating") {
          try {
            const res = await fetch(`/api/voice/conversations/${encodeURIComponent(conversationId)}`, { cache: "no-store" });
            if (res.ok) {
              const data = (await res.json()) as VoiceConversation;
              if (data.status === "done" || data.status === "failed") {
                const finalTurns = data.transcript.length > 0 ? data.transcript : capturedTurns;
                const mapped = evaluationFromAtcAnalysis(data.analysis, finalTurns);
                setPhaseSync({
                  kind: "report",
                  evaluation: mapped ?? preliminaryAtcEvaluation(finalTurns),
                  transcript: toPracticeTurns(finalTurns),
                  durationSec,
                });
                return;
              }
            }
          } catch {
            // retry
          }
          await new Promise((r) => setTimeout(r, POLL_MS));
        }
      }

      setPhaseSync({
        kind: "report",
        evaluation: preliminaryAtcEvaluation(capturedTurns),
        transcript: toPracticeTurns(capturedTurns),
        durationSec,
      });
    },
    [scenario.id, setPhaseSync],
  );

  const endCallRef = useRef<() => Promise<void>>(async () => {});

  const handleMessage = useCallback(
    (message: MessagePayload) => {
      const text = message.message.trim();
      if (text === "") return;
      const now = Date.now();
      const role: VoiceTurn["role"] = message.source === "user" ? "advisor" : "persona";
      const at = startedAtRef.current === null ? 0 : Math.max(0, Math.round((now - startedAtRef.current) / 1000));
      const nextTurn: LiveTurn = { role, text, at, key: `${now}-${turnsRef.current.length}` };
      const updated = [...turnsRef.current, nextTurn];
      turnsRef.current = updated;
      setTurns(updated);

      if (role === "persona") {
        void requestCoachTip(updated);
      } else if (role === "advisor" && !surveyClosingRef.current) {
        // Cierre automático cuando el asesor deriva a la encuesta de satisfacción.
        const norm = normalize(text);
        if (/\b(encuesta|satisfaccion|califiques tu experiencia)\b/.test(norm)) {
          surveyClosingRef.current = true;
          setTimeout(() => {
            if (phaseRef.current === "live") {
              void endCallRef.current();
            }
          }, SURVEY_AUTO_HANGUP_MS);
        }
      }
    },
    [requestCoachTip],
  );

  const conversation = useConversation({
    onConnect: () => {
      startedAtRef.current = Date.now();
      setElapsed(0);
      setGreetingCountdown(4);
      setGreetingTimedOut(false);
      surveyClosingRef.current = false;
      setPhaseSync({ kind: "live" });
    },
    onMessage: handleMessage,
    onDisconnect: () => {
      if (phaseRef.current !== "live") return;
      const durationSec = startedAtRef.current === null ? elapsed : Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      durationRef.current = durationSec;
      setPhaseSync({ kind: "evaluating" });
      void finalizeReport(turnsRef.current, durationSec, conversationIdRef.current);
    },
    onError: () => {
      if (phaseRef.current === "connecting" || phaseRef.current === "preparing") {
        setPhaseSync({ kind: "blocked", reason: "connection" });
      }
    },
  });

  const endCall = useCallback(async () => {
    const durationSec = startedAtRef.current === null ? elapsed : Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    durationRef.current = durationSec;
    setPhaseSync({ kind: "evaluating" });
    try {
      await conversation.endSession();
    } catch {
      // already disconnected
    }
    await finalizeReport(turnsRef.current, durationSec, conversationIdRef.current);
  }, [conversation, elapsed, finalizeReport, setPhaseSync]);

  useEffect(() => {
    endCallRef.current = endCall;
  }, [endCall]);

  // Cronómetro de llamada y regla de 4 segundos para saludo inicial del asesor
  useEffect(() => {
    if (phase.kind !== "live") return;
    const interval = setInterval(() => {
      if (startedAtRef.current === null) return;
      const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setElapsed(secs);
      const remaining = Math.max(0, 4 - secs);
      setGreetingCountdown(remaining);
    }, 250);

    const greetingTimer = setTimeout(() => {
      const advisorSpoke = turnsRef.current.some((t) => t.role === "advisor");
      if (!advisorSpoke && phaseRef.current === "live") {
        setGreetingTimedOut(true);
        try {
          conversation.sendContextualUpdate(
            "Han pasado 4 segundos desde que conectó la llamada entrante y el asesor aún no saludó. Habla ahora como cliente preguntando si hay alguien en línea y exponiendo brevemente el motivo de tu llamada.",
          );
        } catch {
          // ignore if disconnected
        }
      }
    }, GREETING_WINDOW_MS);

    return () => {
      clearInterval(interval);
      clearTimeout(greetingTimer);
    };
  }, [conversation, phase.kind]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns.length]);

  const startCall = useCallback(async () => {
    if (!voiceReady) {
      setPhaseSync({ kind: "blocked", reason: "unavailable" });
      return;
    }
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setPhaseSync({ kind: "blocked", reason: "insecure" });
      return;
    }

    turnsRef.current = [];
    setTurns([]);
    setCoachTip(null);
    setCoachError(null);
    setGreetingTimedOut(false);
    setGreetingCountdown(4);
    persistedReportRef.current = false;
    setPhaseSync({ kind: "preparing" });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setPhaseSync({ kind: "blocked", reason: "mic-missing" });
      } else {
        setPhaseSync({ kind: "blocked", reason: "mic-denied" });
      }
      return;
    }

    setPhaseSync({ kind: "connecting" });
    try {
      const res = await fetch(`/api/voice/token?scenarioId=${encodeURIComponent(scenario.id)}`, { cache: "no-store" });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
        if (body.error === "voice_not_configured" || body.error === "agent_not_setup") {
          setPhaseSync({ kind: "blocked", reason: "unavailable", detail: body.message });
        } else if (body.error === "voice_busy") {
          setPhaseSync({ kind: "blocked", reason: "busy", detail: body.message });
        } else {
          setPhaseSync({ kind: "blocked", reason: "connection", detail: body.message });
        }
        return;
      }
      const { token, conversationId } = (await res.json()) as { token: string; conversationId?: string };
      conversationIdRef.current = conversationId ?? null;
      await conversation.startSession({ conversationToken: token, connectionType: "webrtc" });
    } catch {
      setPhaseSync({ kind: "blocked", reason: "connection" });
    }
  }, [conversation, scenario.id, setPhaseSync, voiceReady]);

  useEffect(() => {
    if (phase.kind !== "report" || persistedReportRef.current) return;
    persistedReportRef.current = true;
    const overallScore = atcWeightedScore(phase.evaluation.scores);
    void fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        academy: "atc",
        mode: practiceMode,
        scenarioId: scenario.id,
        durationSec: phase.durationSec,
        outcome: phase.evaluation.outcome,
        overallScore,
        transcript: phase.transcript,
        evaluation: phase.evaluation.scores,
        improvements: phase.evaluation.improvements,
        coachingSummary: {
          used: effectiveCoachingOn,
          tipsShown: coachTip ? 1 : 0,
        },
      }),
    })
      .then((res) => {
        if (!res.ok && res.status === 503) return;
      })
      .catch(() => {
        // Fail silently so demo mode never breaks.
      });
  }, [phase, practiceMode, scenario.id, effectiveCoachingOn, coachTip]);

  if (phase.kind === "report") {
    return (
      <div className="flex flex-col gap-lg">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <Button type="button" variant="secondary" onClick={() => setPhaseSync({ kind: "idle" })}>
            <RotateCcw aria-hidden="true" className="size-4" /> Practicar otro intento
          </Button>
          <ButtonLink href="/entrenador-atc" variant="ghost">
            Elegir otro escenario
          </ButtonLink>
        </div>
        <AtcVoiceReport
          scenario={scenario}
          evaluation={phase.evaluation}
          transcript={phase.transcript}
          durationSec={phase.durationSec}
        />
      </div>
    );
  }

  const advisorHasSpoken = turns.some((t) => t.role === "advisor");

  return (
    <div className="grid grid-cols-12 gap-lg">
      <div className="col-span-7 flex flex-col gap-lg max-[960px]:col-span-12">
        <Card
          eyebrow="Llamada entrante (Inbound)"
          title={scenario.title}
          action={<Badge tone="orange">{scenario.suggestedLevel}</Badge>}
        >
          <p className="text-body text-ink-muted">{scenario.description}</p>
          <div className="flex flex-wrap items-center gap-xs text-meta text-ink-muted">
            <Badge tone="neutral">{scenario.protocolRef}</Badge>
            {voiceLabel ? <Badge tone="neutral">Voz: {voiceLabel}</Badge> : null}
          </div>

          <Notice tone="note" title="Sin ficha CRM en pantalla">
            Atiende la llamada usando tus aplicaciones externas de validación. El cliente inicia tranquilo (Nivel 1) y su hostilidad evoluciona progresivamente según tu manejo del protocolo.
          </Notice>

          {phase.kind === "idle" ? (
            <div className="flex flex-wrap items-center gap-sm pt-xs">
              <Button type="button" onClick={startCall}>
                <PhoneIncoming aria-hidden="true" className="size-4" /> Atender llamada entrante
              </Button>
              {exampleReportId ? (
                <ButtonLink href={`/entrenador-atc/reportes/${exampleReportId}`} variant="secondary">
                  <FileText aria-hidden="true" className="size-4" /> Ver reporte de ejemplo
                </ButtonLink>
              ) : null}
            </div>
          ) : null}

          {phase.kind === "preparing" || phase.kind === "connecting" ? (
            <div className="flex items-center gap-sm rounded-md border border-border bg-surface-subtle p-md">
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-orange-text" />
              <div>
                <p className="font-medium text-ink">
                  {phase.kind === "preparing" ? "Verificando micrófono…" : "Timbrado entrante conectado…"}
                </p>
                <p className="text-meta text-ink-muted">Prepárate para saludar dentro de los primeros 4 segundos.</p>
              </div>
            </div>
          ) : null}

          {phase.kind === "live" ? (
            <div className="flex flex-col gap-md">
              <div className="flex flex-wrap items-center justify-between gap-sm rounded-md border border-border bg-surface-subtle p-md">
                <div className="flex items-center gap-sm">
                  <AudioLines aria-hidden="true" className="size-5 text-orange-text" />
                  <div>
                    <p className="font-medium text-ink">En llamada · {formatClock(elapsed)}</p>
                    <p className="text-meta text-ink-muted">Máximo {formatClock(MAX_CALL_SECONDS)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-xs">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => conversation.setMuted(!conversation.isMuted)}
                  >
                    {conversation.isMuted ? (
                      <>
                        <MicOff aria-hidden="true" className="size-4" /> Micrófono silenciado
                      </>
                    ) : (
                      <>
                        <Mic aria-hidden="true" className="size-4" /> Silenciar
                      </>
                    )}
                  </Button>
                  <Button type="button" variant="primary" onClick={endCall}>
                    <PhoneOff aria-hidden="true" className="size-4" /> Colgar y evaluar
                  </Button>
                </div>
              </div>

              {!advisorHasSpoken && !greetingTimedOut ? (
                <div className="flex items-center gap-xs rounded-md bg-orange-soft px-sm py-xs text-meta text-orange-text">
                  <Clock aria-hidden="true" className="size-4 shrink-0" />
                  <span>
                    Saluda al cliente según el protocolo WIN antes de <strong>{greetingCountdown} s</strong> («Bienvenido a WIN, te saluda… ¿Con quién tengo el gusto?»).
                  </span>
                </div>
              ) : null}

              <Meter value={Math.min(100, Math.round((elapsed / MAX_CALL_SECONDS) * 100))} />

              <div className="max-h-72 overflow-y-auto rounded-md border border-border p-sm">
                {turns.length === 0 ? (
                  <p className="text-meta text-ink-muted">Esperando tu saludo inicial…</p>
                ) : (
                  <ul className="flex flex-col gap-xs">
                    {turns.map((turn) => (
                      <li key={turn.key} className={cn("text-body", turn.role === "advisor" ? "text-ink" : "text-ink-muted")}>
                        <span className="font-medium text-ink">
                          {turn.role === "advisor" ? "Asesor" : "Cliente"}:{" "}
                        </span>
                        <span>{turn.text}</span>
                      </li>
                    ))}
                    <li ref={transcriptEndRef} />
                  </ul>
                )}
              </div>
            </div>
          ) : null}

          {phase.kind === "evaluating" ? (
            <EvaluatingIndicator elapsedMs={0} title="Evaluando atención con la Pauta de Calidad ATC…" />
          ) : null}

          {phase.kind === "blocked" ? (
            <Notice tone="note" title={BLOCK_COPY[phase.reason].title}>
              <p>{phase.detail ?? BLOCK_COPY[phase.reason].body}</p>
              <div className="mt-sm flex flex-wrap gap-sm">
                <Button type="button" size="sm" onClick={startCall}>
                  Reintentar
                </Button>
                {exampleReportId ? (
                  <ButtonLink href={`/entrenador-atc/reportes/${exampleReportId}`} size="sm" variant="secondary">
                    Ver reporte de ejemplo
                  </ButtonLink>
                ) : null}
              </div>
            </Notice>
          ) : null}
        </Card>
      </div>

      <div className="col-span-5 flex flex-col gap-lg max-[960px]:col-span-12">
        <PracticeModeSelector compact />
        {practiceMode === "exam" ? (
          <Notice tone="note" title="Modo Examen ATC activo">
            Sin coaching, sin ayudas ni checklist en vivo. Al finalizar se generará la evaluación oficial certificable.
          </Notice>
        ) : (
          <>
            <AtcCoachPanel
              enabled={effectiveCoachingOn}
              onToggle={setCoachingOn}
              loading={coachLoading}
              error={coachError}
              tip={coachTip}
              disabled={phase.kind === "evaluating"}
            />
            <AtcLiveChecklist turns={turns} greetingTimedOut={greetingTimedOut} />
            <Card eyebrow="Protocolo de cierre" title="Derivación automática a encuesta">
              <div className="flex items-start gap-xs text-meta text-ink-muted">
                <Headphones aria-hidden="true" className="mt-2xs size-4 shrink-0 text-orange-text" />
                <p>
                  Cuando valides comprensión con pregunta cerrada y transfieras al cliente a la encuesta de satisfacción, la llamada finalizará automáticamente para generar tu reporte ATC.
                </p>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
