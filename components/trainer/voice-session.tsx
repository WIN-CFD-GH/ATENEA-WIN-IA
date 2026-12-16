"use client";

import { ConversationProvider, useConversation, type DisconnectionDetails, type MessagePayload } from "@elevenlabs/react";
import { AudioLines, FileText, Headphones, LoaderCircle, Mic, MicOff, Phone, PhoneOff, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { EvaluatingIndicator } from "@/components/evaluator/evaluation-panels";
import { SameRubricChip } from "@/components/shared/domain-badges";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Meter } from "@/components/ui/meter";
import { Notice } from "@/components/ui/notice";
import type { CoachTurn } from "@/lib/coach/types";
import { weightedScore, type ScoreMap } from "@/lib/domain/rubric";
import type { Persona, PracticeTurn } from "@/lib/domain/trainer";
import { formatClock } from "@/lib/format";
import {
  getExamAssignmentIdFromUrl,
  markExamStarted,
  persistPracticeSession,
} from "@/lib/trainer/exam-client";
import { cn } from "@/lib/utils";
import { MAX_CALL_SECONDS } from "@/lib/voice/evaluation-fields";
import { detectCriteria } from "@/lib/voice/heuristics";
import { silenceBenignSignalLog } from "@/lib/voice/quiet-livekit";
import { requestEvaluation } from "@/lib/evaluator/client";
import { evaluationFromAnalysis, evaluationFromEvaluator, preliminaryEvaluation, type PracticeEvaluation } from "@/lib/voice/report";
import type { VoiceConversation, VoiceConversationStatus, VoiceTurn } from "@/lib/voice/types";

import { CoachPanel } from "./coach-panel";
import { useAdaptedLine } from "./use-adapted-line";
import { LiveChecklist } from "./live-checklist";
import { DIFFICULTY_TONE, HiddenInfoPanel, PersonaHeading } from "./persona-card";
import { PracticeModeSelector, usePracticeMode } from "./practice-mode-selector";
import { useCoachingMode, useLiveCoach, type CoachingSummary } from "./use-live-coach";
import { VoiceReport } from "./voice-report";

export type AdvisorOption = { id: string; name: string; realScores: ScoreMap };

export type VoiceSessionProps = {
  persona: Persona;
  /** False when `pnpm voice:setup` has not created this persona's agent. */
  voiceReady: boolean;
  voiceLabel?: string;
  advisors: readonly AdvisorOption[];
  defaultAdvisorId: string;
  /** A seeded practice report to show when voice is unavailable. */
  exampleReportId?: string;
};

type BlockReason = "mic-denied" | "mic-missing" | "insecure" | "unavailable" | "busy" | "connection";

type Phase =
  | { kind: "idle" }
  | { kind: "preparing" }
  | { kind: "connecting" }
  | { kind: "live" }
  | { kind: "evaluating" }
  | { kind: "report"; evaluation: PracticeEvaluation; transcript: PracticeTurn[]; durationSec: number }
  | { kind: "blocked"; reason: BlockReason; detail?: string };

type LiveTurn = VoiceTurn & { key: string };

/** "ai": the shared OpenRouter evaluator; "elevenlabs": waiting for the ElevenLabs analysis. */
type EvaluationStage = "ai" | "elevenlabs";

const POLL_MS = 3000;
const EVALUATION_TIMEOUT_MS = 60_000;

const BLOCK_COPY: Record<BlockReason, { title: string; body: string }> = {
  "mic-denied": {
    title: "No hay permiso para usar el micrófono",
    body: "Permite el micrófono para este sitio (ícono del candado en la barra de direcciones) y vuelve a intentar.",
  },
  "mic-missing": {
    title: "No se detectó un micrófono",
    body: "Conecta un micrófono o unos audífonos con micrófono y vuelve a intentar.",
  },
  insecure: {
    title: "El navegador bloquea el micrófono en esta página",
    body: "El micrófono solo funciona en páginas seguras: abre la demo con https o desde localhost.",
  },
  unavailable: {
    title: "La práctica por voz no está disponible",
    body: "Este entorno no tiene configurado el servicio de voz. Puedes revisar una sesión de ejemplo con el mismo reporte.",
  },
  busy: {
    title: "El servicio de voz está ocupado",
    body: "Se alcanzó el límite de minutos o de llamadas simultáneas. Intenta en unos minutos o revisa una sesión de ejemplo.",
  },
  connection: {
    title: "No se pudo conectar la llamada",
    body: "Revisa tu conexión e intenta otra vez.",
  },
};

function toPracticeTurns(turns: readonly VoiceTurn[]): PracticeTurn[] {
  return turns.map((turn) => ({ at: turn.at, speaker: turn.role, text: turn.text }));
}

/**
 * Container: the live voice roleplay. The advisor calls the simulated prospect
 * (a private ElevenLabs Agent reached through a server-minted token), watches
 * the rubric tick live, hangs up and gets the report scored with the shared
 * rubric. Degrades to a clear message plus a seeded example, never a crash.
 */
export function VoiceSession(props: VoiceSessionProps) {
  useEffect(() => silenceBenignSignalLog(), []);
  return (
    <ConversationProvider>
      <VoiceSessionInner {...props} />
    </ConversationProvider>
  );
}

function VoiceSessionInner({ persona, voiceReady, voiceLabel, advisors, defaultAdvisorId, exampleReportId }: VoiceSessionProps) {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [turns, setTurns] = useState<LiveTurn[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [advisorId, setAdvisorId] = useState(defaultAdvisorId);
  const [waitedMs, setWaitedMs] = useState(0);
  const [remoteStatus, setRemoteStatus] = useState<VoiceConversationStatus | null>(null);
  const [evalStage, setEvalStage] = useState<EvaluationStage>("ai");
  const personaName = persona.name;

  const phaseRef = useRef<Phase["kind"]>("idle");
  const turnsRef = useRef<LiveTurn[]>([]);
  const startedAtRef = useRef<number | null>(null);
  const durationRef = useRef(0);
  const conversationIdRef = useRef<string | null>(null);
  const persistedReportRef = useRef(false);
  const transcriptEndRef = useRef<HTMLLIElement>(null);

  // Live coaching: a playbook tip after each prospect turn, never blocking the call.
  const [coachingOn, setCoachingOn] = useCoachingMode();
  const [practiceMode] = usePracticeMode();
  const effectiveCoachingOn = practiceMode === "training" && coachingOn;
  const [coachingSummary, setCoachingSummary] = useState<CoachingSummary>({ used: false, tipsShown: 0 });
  const getCoachTurns = useCallback(
    (): CoachTurn[] => turnsRef.current.map((turn) => ({ role: turn.role === "advisor" ? "advisor" : "customer", text: turn.text })),
    [],
  );
  const {
    state: coachState,
    onProspectTurn,
    stop: stopCoach,
    reset: resetCoach,
    summary: coachSummary,
  } = useLiveCoach({ personaId: persona.id, enabled: coachingOn && phase.kind === "live", getTurns: getCoachTurns });
  const adaptedLine = useAdaptedLine({
    personaId: persona.id,
    tip: coachState.tip,
    enabled: coachingOn && phase.kind === "live",
    getTurns: getCoachTurns,
  });
  const toggleCoaching = useCallback(
    (on: boolean) => {
      setCoachingOn(on);
      if (!on) stopCoach();
    },
    [setCoachingOn, stopCoach],
  );

  const go = useCallback((next: Phase) => {
    phaseRef.current = next.kind;
    setPhase(next);
  }, []);

  const finishCall = useCallback(() => {
    if (phaseRef.current !== "live") return;
    const started = startedAtRef.current;
    durationRef.current = started === null ? 0 : Math.round((Date.now() - started) / 1000);
    stopCoach();
    setCoachingSummary(coachSummary());
    setWaitedMs(0);
    setRemoteStatus(null);
    setEvalStage("ai");
    go({ kind: "evaluating" });
  }, [coachSummary, go, stopCoach]);

  const onMessage = useCallback((payload: MessagePayload) => {
    const text = payload.message.trim();
    if (text === "") return;
    const role = payload.role === "user" ? "advisor" : "persona";
    const key = `${role}-${payload.response_id ?? payload.event_id}`;
    const started = startedAtRef.current;
    const at = started === null ? 0 : Math.round((Date.now() - started) / 1000);
    const current = turnsRef.current;
    const index = current.findIndex((turn) => turn.key === key);
    const next =
      index === -1 ? [...current, { key, role, text, at } as LiveTurn] : current.map((turn, i) => (i === index ? { ...turn, text } : turn));
    turnsRef.current = next;
    setTurns(next);
    if (role === "persona") onProspectTurn();
  }, [onProspectTurn]);

  const onConnect = useCallback(
    ({ conversationId }: { conversationId: string }) => {
      if (conversationId !== "") conversationIdRef.current = conversationId;
      startedAtRef.current = Date.now();
      const examId = getExamAssignmentIdFromUrl();
      if (practiceMode === "exam" && examId) {
        void markExamStarted(examId);
      }
      go({ kind: "live" });
    },
    [go, practiceMode],
  );

  const onDisconnect = useCallback(
    (details: DisconnectionDetails) => {
      if (phaseRef.current === "live") {
        finishCall();
        return;
      }
      if (phaseRef.current === "connecting" || phaseRef.current === "preparing") {
        go({ kind: "blocked", reason: "connection", detail: details.reason === "error" ? details.message : undefined });
      }
    },
    [finishCall, go],
  );

  const onError = useCallback(
    (message: string) => {
      if (phaseRef.current === "connecting" || phaseRef.current === "preparing") {
        go({ kind: "blocked", reason: "connection", detail: message });
      }
    },
    [go],
  );

  const { startSession, endSession, isSpeaking, getId } = useConversation({ onConnect, onDisconnect, onMessage, onError });
  // The SDK does not guarantee a stable `getId` identity; read it through a ref
  // so the post-call evaluation effect runs exactly once per hang-up.
  const getIdRef = useRef(getId);
  useEffect(() => {
    getIdRef.current = getId;
  }, [getId]);

  const hangUp = useCallback(() => {
    finishCall();
    endSession();
  }, [endSession, finishCall]);

  // Call clock; the 5:00 limit is enforced here as well as by the agent.
  useEffect(() => {
    if (phase.kind !== "live") return;
    const timer = window.setInterval(() => {
      const started = startedAtRef.current ?? Date.now();
      const seconds = Math.floor((Date.now() - started) / 1000);
      setElapsed(Math.min(seconds, MAX_CALL_SECONDS));
      if (seconds >= MAX_CALL_SECONDS) hangUp();
    }, 500);
    return () => window.clearInterval(timer);
  }, [phase.kind, hangUp]);

  // Keep the newest line of the transcript in view.
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [turns.length]);

  const persistCtxRef = useRef({ advisorId, personaId: persona.id, practiceMode, coachingSummary });
  useEffect(() => {
    persistCtxRef.current = { advisorId, personaId: persona.id, practiceMode, coachingSummary };
  }, [advisorId, persona.id, practiceMode, coachingSummary]);

  // After hanging up: the shared AI evaluator scores the captured transcript
  // first; if it is unavailable, poll the ElevenLabs analysis; last, the heuristic.
  useEffect(() => {
    if (phase.kind !== "evaluating") return;
    let cancelled = false;
    const controller = new AbortController();
    let stageStarted = Date.now();
    const captured: VoiceTurn[] = turnsRef.current.map(({ role, text, at }) => ({ role, text, at }));
    let conversationId = conversationIdRef.current;
    if (conversationId === null) {
      try {
        conversationId = getIdRef.current() || null;
      } catch {
        conversationId = null;
      }
    }

    const finish = (
      evaluation: PracticeEvaluation,
      transcript: readonly VoiceTurn[],
      evaluatorModel?: string | null,
    ) => {
      if (cancelled) return;
      const practiceTurns = toPracticeTurns(transcript);
      const examId = getExamAssignmentIdFromUrl();
      const ctx = persistCtxRef.current;
      void persistPracticeSession({
        id: crypto.randomUUID(),
        academy: "comercial",
        mode: ctx.practiceMode,
        advisorId: ctx.advisorId,
        personaId: ctx.personaId,
        scenarioId: ctx.personaId,
        durationSec: durationRef.current,
        outcome: evaluation.outcome,
        overallScore: weightedScore(evaluation.scores),
        transcript: practiceTurns,
        evaluation: Object.entries(evaluation.scores).map(([criterionId, score]) => ({
          criterionId,
          score,
        })),
        improvements: evaluation.improvements,
        coachingSummary: ctx.practiceMode === "exam" ? {} : ctx.coachingSummary,
        examAssignmentId: ctx.practiceMode === "exam" ? examId : null,
        startedAt: startedAtRef.current ? new Date(startedAtRef.current).toISOString() : null,
        evaluatorModel: evaluatorModel ?? null,
      });
      go({ kind: "report", evaluation, transcript: practiceTurns, durationSec: durationRef.current });
    };
    const fallback = () => finish(preliminaryEvaluation(captured), captured);

    let timer = 0;
    const clock = window.setInterval(() => setWaitedMs(Date.now() - stageStarted), 500);
    const tick = async () => {
      if (cancelled) return;
      const waited = Date.now() - stageStarted;
      setWaitedMs(waited);
      if (conversationId === null || waited > EVALUATION_TIMEOUT_MS) {
        fallback();
        return;
      }
      try {
        const response = await fetch(`/api/voice/conversations/${encodeURIComponent(conversationId)}`, { cache: "no-store" });
        if (cancelled) return;
        if (response.status === 400 || response.status === 404 || response.status === 503) {
          fallback();
          return;
        }
        if (response.ok) {
          const data = (await response.json()) as VoiceConversation;
          if (cancelled) return;
          setRemoteStatus(data.status);
          const transcript = data.transcript.length > 0 ? data.transcript : captured;
          if (data.status === "done") {
            finish(evaluationFromAnalysis(data.analysis, transcript) ?? preliminaryEvaluation(transcript), transcript);
            return;
          }
          if (data.status === "failed") {
            finish(preliminaryEvaluation(transcript), transcript);
            return;
          }
        }
      } catch {
        // Transient network error: keep polling until the timeout.
      }
      timer = window.setTimeout(tick, POLL_MS);
    };

    const pollElevenLabs = () => {
      if (cancelled) return;
      stageStarted = Date.now();
      setWaitedMs(0);
      setEvalStage("elevenlabs");
      timer = window.setTimeout(tick, 500);
    };

    const evaluateWithSharedEvaluator = async () => {
      const result = await requestEvaluation(
        {
          turns: captured.map((turn) => ({ role: turn.role === "advisor" ? "advisor" : "customer", text: turn.text })),
          context: { kind: "practice", personaName },
        },
        controller.signal,
      );
      if (cancelled) return;
      if (result.ok) {
        finish(evaluationFromEvaluator(result.evaluation), captured, result.evaluation.model);
        return;
      }
      pollElevenLabs();
    };

    const advisorSpoke = captured.some((turn) => turn.role === "advisor" && turn.text.trim() !== "");
    if (advisorSpoke) void evaluateWithSharedEvaluator();
    else timer = window.setTimeout(pollElevenLabs, 0);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
      window.clearInterval(clock);
    };
  }, [phase.kind, go, personaName]);

  const startCall = useCallback(async () => {
    if (!voiceReady) return;
    turnsRef.current = [];
    setTurns([]);
    setElapsed(0);
    startedAtRef.current = null;
    conversationIdRef.current = null;
    persistedReportRef.current = false;
    resetCoach();
    go({ kind: "preparing" });

    if (!window.isSecureContext || navigator.mediaDevices?.getUserMedia === undefined) {
      go({ kind: "blocked", reason: "insecure" });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      for (const track of stream.getTracks()) track.stop();
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      go({ kind: "blocked", reason: name === "NotFoundError" || name === "OverconstrainedError" ? "mic-missing" : "mic-denied" });
      return;
    }

    let token: string;
    try {
      const response = await fetch(`/api/voice/token?personaId=${encodeURIComponent(persona.id)}`, { cache: "no-store" });
      const body = (await response.json().catch(() => null)) as {
        token?: string;
        conversationId?: string;
        error?: string;
        message?: string;
      } | null;
      if (!response.ok || body?.token === undefined) {
        const reason: BlockReason = response.status === 503 ? (body?.error === "voice_busy" ? "busy" : "unavailable") : "connection";
        go({ kind: "blocked", reason, detail: body?.message });
        return;
      }
      token = body.token;
      conversationIdRef.current = body.conversationId ?? null;
    } catch {
      go({ kind: "blocked", reason: "connection" });
      return;
    }

    go({ kind: "connecting" });
    startSession({ conversationToken: token, connectionType: "webrtc" });
  }, [go, persona.id, resetCoach, startSession, voiceReady]);

  const practiceAgain = useCallback(() => {
    turnsRef.current = [];
    setTurns([]);
    setElapsed(0);
    resetCoach();
    go({ kind: "idle" });
  }, [go, resetCoach]);

  const advisor = advisors.find((item) => item.id === advisorId) ?? advisors[0];

  useEffect(() => {
    if (phase.kind !== "report" || persistedReportRef.current) return;
    persistedReportRef.current = true;
    const overallScore = weightedScore(phase.evaluation.scores);
    void fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        academy: "comercial",
        mode: practiceMode,
        advisorId,
        personaId: persona.id,
        durationSec: phase.durationSec,
        outcome: phase.evaluation.outcome,
        overallScore,
        transcript: phase.transcript,
        evaluation: phase.evaluation.scores,
        improvements: phase.evaluation.improvements,
        coachingSummary,
      }),
    })
      .then((res) => {
        if (!res.ok && res.status === 503) return;
      })
      .catch(() => {
        // Fail silently so demo mode never breaks.
      });
  }, [phase, practiceMode, advisorId, persona.id, coachingSummary]);

  const detection = useMemo(() => detectCriteria(turns.filter((turn) => turn.role === "advisor").map((turn) => turn.text)), [turns]);

  if (phase.kind === "report" && advisor !== undefined) {
    return (
      <VoiceReport
        persona={persona}
        advisorName={advisor.name}
        realScores={advisor.realScores}
        evaluation={phase.evaluation}
        transcript={phase.transcript}
        durationSec={phase.durationSec}
        coaching={coachingSummary}
        onPracticeAgain={practiceAgain}
      />
    );
  }

  const inCall = phase.kind === "live";
  const busy = phase.kind === "preparing" || phase.kind === "connecting";
  const remaining = MAX_CALL_SECONDS - elapsed;

  return (
    <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-xl max-[1100px]:grid-cols-1">
      <div className="flex min-w-0 flex-col gap-xl">
        <Card
          tone="focal"
          eyebrow="Sesión en vivo"
          title={phase.kind === "evaluating" ? "Evaluando con la rúbrica…" : `Llamada a ${persona.name}`}
          action={<SameRubricChip />}
        >
          {phase.kind === "evaluating" ? (
            <EvaluatingPanel stage={evalStage} waitedMs={waitedMs} remoteStatus={remoteStatus} onSkip={() => {
              const captured = turnsRef.current.map(({ role, text, at }) => ({ role, text, at }));
              go({
                kind: "report",
                evaluation: preliminaryEvaluation(captured),
                transcript: toPracticeTurns(captured),
                durationSec: durationRef.current,
              });
            }} />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-xl">
                <CallButton inCall={inCall} busy={busy} disabled={!voiceReady || phase.kind === "blocked"} onCall={startCall} onHangUp={hangUp} />
                <div className="flex min-w-[220px] flex-1 flex-col gap-xs">
                  <CallStatus phase={phase.kind} isSpeaking={isSpeaking} />
                  <div className="flex items-baseline gap-xs">
                    <span className="font-display text-h2 tabular-nums">{formatClock(elapsed)}</span>
                    <span className="text-meta text-ink-muted">/ {formatClock(MAX_CALL_SECONDS)}</span>
                    {inCall && remaining <= 30 ? <Badge tone="note">Quedan {remaining} s</Badge> : null}
                  </div>
                  <Meter value={(elapsed / MAX_CALL_SECONDS) * 100} color="var(--color-win-orange)" label="Tiempo de llamada" />
                </div>
              </div>

              {phase.kind === "blocked" ? (
                <BlockedNotice
                  reason={phase.reason}
                  detail={phase.detail}
                  exampleReportId={exampleReportId}
                  onRetry={() => go({ kind: "idle" })}
                />
              ) : !voiceReady ? (
                <BlockedNotice reason="unavailable" exampleReportId={exampleReportId} />
              ) : phase.kind === "idle" ? (
                <MicExplainer />
              ) : null}
            </>
          )}
        </Card>

        <Card eyebrow="Transcripción en vivo" title="Lo que se dice en la llamada">
          {turns.length === 0 ? (
            <p className="text-meta text-ink-muted">
              {inCall ? "Escuchando… la transcripción aparece aquí mientras hablan." : "La transcripción aparecerá aquí durante la llamada."}
            </p>
          ) : (
            <ol className="m-0 flex max-h-[420px] list-none flex-col gap-xs overflow-y-auto p-0 pr-2xs" aria-live="polite">
              {turns.map((turn) => {
                const isAdvisor = turn.role === "advisor";
                return (
                  <li key={turn.key} className={cn("flex", isAdvisor ? "justify-start" : "justify-end")}>
                    <div
                      className={cn(
                        "flex max-w-[82%] flex-col gap-3xs rounded-card px-md py-sm text-label shadow-tile",
                        isAdvisor ? "rounded-tl-chip bg-white" : "rounded-tr-chip bg-tile-voice",
                      )}
                    >
                      <span className="text-micro text-ink-muted">
                        <span className={cn("font-medium", isAdvisor ? "text-win-orange-deep" : "text-viz-1")}>
                          {isAdvisor ? "Asesor (tú)" : `${persona.name} (prospecto)`}
                        </span>{" "}
                        · <span className="tabular-nums">{formatClock(turn.at)}</span>
                      </span>
                      <span>{turn.text}</span>
                    </div>
                  </li>
                );
              })}
              <li ref={transcriptEndRef} aria-hidden="true" className="h-0" />
            </ol>
          )}
        </Card>
      </div>

      <div className="flex min-w-0 flex-col gap-xl">
        <PracticeModeSelector compact />

        {practiceMode === "exam" ? (
          <Notice tone="note" title="Modo Examen activo">
            Sin coaching, sin ayudas ni recomendaciones. Recibirás tu evaluación oficial y nota final certificable al finalizar.
          </Notice>
        ) : (
          <CoachPanel enabled={effectiveCoachingOn} onToggle={toggleCoaching} live={inCall} state={coachState} adaptedLine={adaptedLine} />
        )}

        <Card eyebrow="A quién llamas" title="Prospecto" action={<Badge tone={DIFFICULTY_TONE[persona.difficulty]}>{persona.difficulty}</Badge>}>
          <PersonaHeading persona={persona} />
          <dl className="m-0 flex flex-col gap-xs text-meta">
            <div>
              <dt className="text-micro text-ink-muted">Contexto público</dt>
              <dd className="m-0">{persona.publicContext}</dd>
            </div>
            <div>
              <dt className="text-micro text-ink-muted">Actitud</dt>
              <dd className="m-0">{persona.attitude}</dd>
            </div>
            {voiceLabel === undefined ? null : (
              <div>
                <dt className="text-micro text-ink-muted">Voz del prospecto</dt>
                <dd className="m-0">{voiceLabel}</dd>
              </div>
            )}
          </dl>
          <HiddenInfoPanel persona={persona} />
          <label className="flex flex-col gap-2xs">
            <span className="text-micro font-medium uppercase tracking-eyebrow text-ink-muted">Practicas como</span>
            <select
              value={advisorId}
              disabled={inCall || busy || phase.kind === "evaluating"}
              onChange={(event) => setAdvisorId(event.target.value)}
              className="h-(--control-md) rounded-panel border border-line-strong bg-white px-md text-label disabled:opacity-60"
            >
              {advisors.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <span className="text-micro text-ink-muted">El reporte compara la práctica con el promedio de sus llamadas reales.</span>
          </label>
        </Card>

        {practiceMode === "training" ? (
          <Card
            eyebrow="Rúbrica en vivo"
            title="Lo que ya cubriste"
            description="Se marca al detectar señales en tus frases. La evaluación final la hace el evaluador al colgar."
            action={<SameRubricChip />}
          >
            <LiveChecklist detection={detection} />
          </Card>
        ) : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- pieces

function CallButton({
  inCall,
  busy,
  disabled,
  onCall,
  onHangUp,
}: {
  inCall: boolean;
  busy: boolean;
  disabled: boolean;
  onCall: () => void;
  onHangUp: () => void;
}) {
  if (inCall) {
    return (
      <button
        type="button"
        onClick={onHangUp}
        className="inline-flex size-24 shrink-0 cursor-pointer flex-col items-center justify-center gap-3xs rounded-pill bg-tint-failed-ink text-label font-medium text-white shadow-tile transition-transform duration-(--motion-fast) hover:scale-[1.03] focus-visible:shadow-[var(--focus-ring)]"
      >
        <PhoneOff aria-hidden="true" className="size-7" />
        Colgar
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onCall}
      disabled={disabled || busy}
      className="inline-flex size-24 shrink-0 cursor-pointer flex-col items-center justify-center gap-3xs rounded-pill bg-win-orange text-label font-medium text-white shadow-tile transition-transform duration-(--motion-fast) hover:scale-[1.03] hover:bg-win-orange-deep focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:scale-100"
    >
      {busy ? <LoaderCircle aria-hidden="true" className="size-7 animate-spin" /> : <Phone aria-hidden="true" className="size-7" />}
      {busy ? "Conectando" : "Llamar"}
    </button>
  );
}

function CallStatus({ phase, isSpeaking }: { phase: Phase["kind"]; isSpeaking: boolean }) {
  if (phase === "preparing") return <StatusLine tone="note" icon={<Mic aria-hidden="true" className="size-4" />} text="Pidiendo permiso del micrófono…" />;
  if (phase === "connecting") return <StatusLine tone="note" icon={<LoaderCircle aria-hidden="true" className="size-4 animate-spin" />} text="Conectando…" />;
  if (phase === "live") {
    return (
      <div className="flex flex-wrap items-center gap-xs">
        <Badge tone="ready" icon={<span aria-hidden="true" className="size-2 rounded-pill bg-tint-ready-ink" />}>
          En llamada
        </Badge>
        <span className="inline-flex items-center gap-2xs text-label font-medium" aria-live="polite">
          {isSpeaking ? (
            <>
              <AudioLines aria-hidden="true" className="size-4 animate-pulse text-viz-1" /> El prospecto está hablando
            </>
          ) : (
            <>
              <Mic aria-hidden="true" className="size-4 text-win-orange-deep" /> Escuchando… es tu turno
            </>
          )}
        </span>
      </div>
    );
  }
  if (phase === "blocked") return <StatusLine tone="failed" icon={<MicOff aria-hidden="true" className="size-4" />} text="Llamada no disponible" />;
  return <StatusLine tone="neutral" icon={<Phone aria-hidden="true" className="size-4" />} text="Listo para llamar" />;
}

function StatusLine({ tone, icon, text }: { tone: "note" | "failed" | "neutral"; icon: ReactNode; text: string }) {
  return (
    <Badge tone={tone} icon={icon} className="self-start">
      {text}
    </Badge>
  );
}

function MicExplainer() {
  return (
    <div className="flex flex-col gap-sm rounded-panel bg-white/70 px-lg py-md text-meta">
      <p className="flex items-center gap-xs font-medium">
        <Headphones aria-hidden="true" className="size-4 text-win-orange-deep" /> Antes de llamar
      </p>
      <ol className="m-0 flex flex-col gap-2xs pl-lg">
        <li>Al pulsar «Llamar», el navegador pedirá permiso para usar el micrófono.</li>
        <li>El prospecto contesta como en una llamada real: preséntate, descubre y ofrece. Responde según su actitud y objeciones ocultas.</li>
        <li>La llamada dura como máximo 5 minutos. Al colgar, el evaluador la puntúa con la misma rúbrica que las llamadas reales.</li>
      </ol>
      <p className="text-micro text-ink-muted">
        Usa audífonos para evitar eco. El audio se envía al servicio de voz solo durante la llamada.
      </p>
    </div>
  );
}

function BlockedNotice({
  reason,
  detail,
  exampleReportId,
  onRetry,
}: {
  reason: BlockReason;
  detail?: string;
  exampleReportId?: string;
  onRetry?: () => void;
}) {
  const copy = BLOCK_COPY[reason];
  return (
    <div className="flex flex-col gap-sm">
      <Notice tone="note" title={copy.title}>
        {copy.body}
        {detail === undefined || detail === "" ? null : <span className="mt-3xs block text-micro opacity-80">Detalle: {detail}</span>}
      </Notice>
      <div className="flex flex-wrap items-center gap-sm">
        {exampleReportId === undefined ? null : (
          <ButtonLink href={`/entrenador/reportes/${exampleReportId}`} variant="secondary" icon={<FileText aria-hidden="true" className="size-4" />}>
            Ver sesión de ejemplo
          </ButtonLink>
        )}
        {onRetry === undefined ? null : (
          <Button variant="ghost" onClick={onRetry} icon={<RotateCcw aria-hidden="true" className="size-4" />}>
            Reintentar
          </Button>
        )}
      </div>
    </div>
  );
}

const REMOTE_STATUS_COPY: Record<VoiceConversationStatus, string> = {
  initiated: "Registrando la llamada…",
  "in-progress": "Cerrando la llamada…",
  processing: "El evaluador está puntuando cada criterio…",
  done: "Listo.",
  failed: "El evaluador no pudo procesar la llamada.",
};

function EvaluatingPanel({
  stage,
  waitedMs,
  remoteStatus,
  onSkip,
}: {
  stage: EvaluationStage;
  waitedMs: number;
  remoteStatus: VoiceConversationStatus | null;
  onSkip: () => void;
}) {
  if (stage === "ai") {
    return (
      <div className="flex flex-col gap-md">
        <EvaluatingIndicator elapsedMs={waitedMs} title="El evaluador IA está puntuando tu práctica…" />
        <div>
          <Button variant="ghost" size="sm" onClick={onSkip}>
            Ver evaluación preliminar ahora
          </Button>
        </div>
      </div>
    );
  }
  const progress = Math.min(95, (waitedMs / EVALUATION_TIMEOUT_MS) * 100);
  return (
    <div className="flex flex-col gap-md">
      <p className="text-micro text-ink-muted">El evaluador IA no está disponible; usamos el análisis de ElevenLabs con la misma rúbrica.</p>
      <div className="flex items-center gap-md">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-pill bg-white text-win-orange-deep shadow-tile">
          <LoaderCircle aria-hidden="true" className="size-6 animate-spin" />
        </span>
        <div className="flex flex-col gap-3xs">
          <p className="text-label font-medium" aria-live="polite">
            {remoteStatus === null ? "Enviando la llamada al evaluador…" : REMOTE_STATUS_COPY[remoteStatus]}
          </p>
          <p className="text-meta text-ink-muted">
            7 criterios ponderados, con la cita que justifica cada puntaje y una sugerencia. Suele tardar menos de un minuto.
          </p>
        </div>
      </div>
      <Meter value={progress} size="md" color="var(--color-win-orange)" label="Progreso de la evaluación" />
      <div>
        <Button variant="ghost" size="sm" onClick={onSkip}>
          Ver evaluación preliminar ahora
        </Button>
      </div>
    </div>
  );
}
