"use client";

import { ConversationProvider, useConversation, type MessagePayload } from "@elevenlabs/react";
import {
  AlertTriangle,
  AudioLines,
  Clock,
  FileText,
  Headphones,
  LoaderCircle,
  Mic,
  MicOff,
  PhoneIncoming,
  PhoneOff,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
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
import {
  getExamAssignmentIdFromUrl,
  markExamStarted,
  persistPracticeSession,
  reportExamIncident,
} from "@/lib/trainer/exam-client";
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
  /** Academia activa para asignar cliente real de BD_datos de clientes (excepto comercial). */
  academy?: string;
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

type LiveTurn = VoiceTurn & {
  key: string;
  eventId?: number;
  responseId?: string;
  uncertain?: boolean;
};

const GREETING_WINDOW_MS = 4_000;
const VAD_SPEECH_THRESHOLD = 0.65;
const AI_STALL_TIMEOUT_MS = 12_000;
const POLL_MS = 3_000;
const EVALUATION_TIMEOUT_MS = 60_000;
const SURVEY_AUTO_HANGUP_MS = 2_500;

const MIC_CONSTRAINTS: MediaStreamConstraints = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
    channelCount: 1,
  },
};

function isLikelyUncertainSegment(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length <= 2) return true;
  if (/(\.\.\.|…|-)$/.test(trimmed) && trimmed.split(/\s+/).length <= 3) return true;
  return false;
}

async function acquireNoiseReducedMicStream(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia(MIC_CONSTRAINTS);
  } catch (err) {
    const name = err instanceof DOMException ? err.name : "";
    if (name === "OverconstrainedError" || name === "TypeError") {
      return await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    throw err;
  }
}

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

function AtcVoiceSessionInner({ scenario, voiceReady, voiceLabel, exampleReportId, academy = "atc" }: AtcVoiceSessionProps) {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [turns, setTurns] = useState<LiveTurn[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [greetingCountdown, setGreetingCountdown] = useState<number>(4);
  const [greetingTimedOut, setGreetingTimedOut] = useState(false);
  const [greetingStarted, setGreetingStarted] = useState(false);
  const examStartedAtRef = useRef<string | null>(null);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [examIncidentLogged, setExamIncidentLogged] = useState<string | null>(null);
  const [aiStalled, setAiStalled] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string>("disconnected");
  const [conversationMode, setConversationMode] = useState<"speaking" | "listening">("listening");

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
  const greetingStartedAtSecRef = useRef<number | null>(null);
  const durationRef = useRef(0);
  const conversationIdRef = useRef<string | null>(null);
  const assignedCustomerContextRef = useRef<string | null>(null);
  const surveyClosingRef = useRef(false);
  const surveyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aiStallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seenEventIdsRef = useRef<Set<number>>(new Set());
  const micStreamRef = useRef<MediaStream | null>(null);
  const suppressReportRef = useRef(false);
  const startingRef = useRef(false);
  const activeRunIdRef = useRef(0);
  const transcriptEndRef = useRef<HTMLLIElement>(null);
  const [hasAssignedCustomer, setHasAssignedCustomer] = useState(false);

  const setPhaseSync = useCallback((next: Phase) => {
    phaseRef.current = next.kind;
    setPhase(next);
  }, []);

  const clearTimers = useCallback(() => {
    if (surveyTimerRef.current !== null) {
      clearTimeout(surveyTimerRef.current);
      surveyTimerRef.current = null;
    }
    if (aiStallTimerRef.current !== null) {
      clearTimeout(aiStallTimerRef.current);
      aiStallTimerRef.current = null;
    }
  }, []);

  const releaseMicStream = useCallback(() => {
    if (micStreamRef.current !== null) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
  }, []);

  const scheduleAiStallWatch = useCallback(() => {
    if (aiStallTimerRef.current !== null) {
      clearTimeout(aiStallTimerRef.current);
      aiStallTimerRef.current = null;
    }
    setAiStalled(false);
    aiStallTimerRef.current = setTimeout(() => {
      if (phaseRef.current === "live") {
        setAiStalled(true);
      }
    }, AI_STALL_TIMEOUT_MS);
  }, []);

  const resetSessionState = useCallback(() => {
    clearTimers();
    releaseMicStream();
    turnsRef.current = [];
    startedAtRef.current = null;
    greetingStartedAtSecRef.current = null;
    durationRef.current = 0;
    conversationIdRef.current = null;
    assignedCustomerContextRef.current = null;
    surveyClosingRef.current = false;
    seenEventIdsRef.current.clear();
    setTurns([]);
    setElapsed(0);
    setGreetingCountdown(4);
    setGreetingTimedOut(false);
    setGreetingStarted(false);
    setHasAssignedCustomer(false);
    setCoachTip(null);
    setCoachError(null);
    setConfirmRestart(false);
    setAiStalled(false);
    setConnectionStatus("disconnected");
    setConversationMode("listening");
  }, [clearTimers, releaseMicStream]);

  const requestCoachTip = useCallback(
    async (currentTurns: readonly LiveTurn[]) => {
      if (!effectiveCoachingOn || phaseRef.current !== "live" || currentTurns.length === 0) return;
      setCoachLoading(true);
      setCoachError(null);
      try {
        const res = await fetch("/api/coach/atc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scenarioId: scenario.id,
            academy,
            mode: practiceMode,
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
    [academy, effectiveCoachingOn, practiceMode, scenario.id],
  );

  const finalizeReport = useCallback(
    async (
      capturedTurns: readonly VoiceTurn[],
      durationSec: number,
      conversationId: string | null,
      runId: number,
      greetingStartSec: number | null,
    ) => {
      if (runId !== activeRunIdRef.current) return;
      if (capturedTurns.length > 0) {
        const ai = await requestAtcEvaluation(capturedTurns, scenario.id, greetingStartSec);
        if (runId !== activeRunIdRef.current) return;
        if (ai.ok) {
          const finalEval = evaluationFromAtcEvaluator(ai.evaluation);
          const finalTranscript = toPracticeTurns(capturedTurns);
          const examId = getExamAssignmentIdFromUrl();
          void persistPracticeSession({
            id: crypto.randomUUID(),
            academy,
            mode: practiceMode,
            scenarioId: scenario.id,
            durationSec,
            outcome: finalEval.outcome,
            overallScore: atcWeightedScore(finalEval.scores),
            transcript: finalTranscript,
            evaluation: finalEval.scores,
            improvements: finalEval.improvements,
            coachingSummary: practiceMode === "exam" ? {} : { summary: finalEval.summary },
            examAssignmentId: practiceMode === "exam" ? examId : null,
            startedAt: examStartedAtRef.current,
            evaluatorModel: ai.evaluation.model ?? null,
          });
          setPhaseSync({
            kind: "report",
            evaluation: finalEval,
            transcript: finalTranscript,
            durationSec,
          });
          return;
        }
      }

      if (conversationId !== null) {
        const deadline = Date.now() + EVALUATION_TIMEOUT_MS;
        while (Date.now() < deadline && phaseRef.current === "evaluating" && runId === activeRunIdRef.current) {
          try {
            const res = await fetch(`/api/voice/conversations/${encodeURIComponent(conversationId)}`, { cache: "no-store" });
            if (runId !== activeRunIdRef.current) return;
            if (res.ok) {
              const data = (await res.json()) as VoiceConversation;
              if (data.status === "done" || data.status === "failed") {
                const finalTurns = data.transcript.length > 0 ? data.transcript : capturedTurns;
                const mapped = evaluationFromAtcAnalysis(data.analysis, finalTurns);
                const finalEval = mapped ?? preliminaryAtcEvaluation(finalTurns);
                const finalTranscript = toPracticeTurns(finalTurns);
                const examId = getExamAssignmentIdFromUrl();
                void persistPracticeSession({
                  id: crypto.randomUUID(),
                  academy,
                  mode: practiceMode,
                  scenarioId: scenario.id,
                  durationSec,
                  outcome: finalEval.outcome,
                  overallScore: atcWeightedScore(finalEval.scores),
                  transcript: finalTranscript,
                  evaluation: finalEval.scores,
                  improvements: finalEval.improvements,
                  coachingSummary: practiceMode === "exam" ? {} : { summary: finalEval.summary },
                  examAssignmentId: practiceMode === "exam" ? examId : null,
                  startedAt: examStartedAtRef.current,
                });
                setPhaseSync({
                  kind: "report",
                  evaluation: finalEval,
                  transcript: finalTranscript,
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

      if (runId !== activeRunIdRef.current) return;
      const fallbackEval = preliminaryAtcEvaluation(capturedTurns);
      const fallbackTranscript = toPracticeTurns(capturedTurns);
      const examId = getExamAssignmentIdFromUrl();
      void persistPracticeSession({
        id: crypto.randomUUID(),
        academy,
        mode: practiceMode,
        scenarioId: scenario.id,
        durationSec,
        outcome: fallbackEval.outcome,
        overallScore: atcWeightedScore(fallbackEval.scores),
        transcript: fallbackTranscript,
        evaluation: fallbackEval.scores,
        improvements: fallbackEval.improvements,
        coachingSummary: practiceMode === "exam" ? {} : { summary: fallbackEval.summary },
        examAssignmentId: practiceMode === "exam" ? examId : null,
        startedAt: examStartedAtRef.current,
      });
      setPhaseSync({
        kind: "report",
        evaluation: fallbackEval,
        transcript: fallbackTranscript,
        durationSec,
      });
    },
    [academy, practiceMode, scenario.id, setPhaseSync],
  );

  const endCallRef = useRef<() => Promise<void>>(async () => {});

  const handleMessage = useCallback(
    (message: MessagePayload) => {
      const text = message.message.trim();
      if (text === "") return;

      // RFC-0055 Tarea 5: Deduplicar por event_id y actualizar turnos por response_id sin inventar texto.
      if (typeof message.event_id === "number" && seenEventIdsRef.current.has(message.event_id)) {
        return;
      }

      const now = Date.now();
      const role: VoiceTurn["role"] = message.role === "user" ? "advisor" : "persona";
      const at = startedAtRef.current === null ? 0 : Math.max(0, Math.round((now - startedAtRef.current) / 1000));
      const uncertain = isLikelyUncertainSegment(text);

      // RFC-0055 Tarea 1: Registrar inicio real del saludo (no la duración total).
      if (role === "advisor" && greetingStartedAtSecRef.current === null) {
        greetingStartedAtSecRef.current = startedAtRef.current === null ? 0 : Math.max(0, (now - startedAtRef.current) / 1000);
        setGreetingStarted(true);
      }

      let updated: LiveTurn[];
      const prevTurns = turnsRef.current;

      if (role === "persona" && message.response_id) {
        const idx = prevTurns.findIndex((t) => t.role === "persona" && t.responseId === message.response_id);
        if (idx >= 0) {
          updated = [...prevTurns];
          updated[idx] = { ...updated[idx]!, text, uncertain, eventId: message.event_id };
        } else {
          updated = [
            ...prevTurns,
            { role, text, at, key: `${now}-${prevTurns.length}`, eventId: message.event_id, responseId: message.response_id, uncertain },
          ];
        }
      } else {
        const prev = prevTurns[prevTurns.length - 1];
        if (
          prev &&
          prev.role === role &&
          prev.text.toLowerCase() === text.toLowerCase() &&
          Math.abs(at - prev.at) <= 2
        ) {
          if (typeof message.event_id === "number") seenEventIdsRef.current.add(message.event_id);
          return;
        }
        updated = [
          ...prevTurns,
          { role, text, at, key: `${now}-${prevTurns.length}`, eventId: message.event_id, responseId: message.response_id, uncertain },
        ];
      }

      if (typeof message.event_id === "number") seenEventIdsRef.current.add(message.event_id);
      turnsRef.current = updated;
      setTurns(updated);

      if (role === "persona") {
        // La IA respondió: limpiar watchdog de falta de respuesta.
        if (aiStallTimerRef.current !== null) {
          clearTimeout(aiStallTimerRef.current);
          aiStallTimerRef.current = null;
        }
        setAiStalled(false);
        void requestCoachTip(updated);
      } else if (role === "advisor") {
        scheduleAiStallWatch();
        if (!surveyClosingRef.current) {
          // Cierre automático cuando el asesor deriva a la encuesta de satisfacción.
          const norm = normalize(text);
          if (/\b(encuesta|satisfaccion|califiques tu experiencia)\b/.test(norm)) {
            surveyClosingRef.current = true;
            surveyTimerRef.current = setTimeout(() => {
              if (phaseRef.current === "live") {
                void endCallRef.current();
              }
            }, SURVEY_AUTO_HANGUP_MS);
          }
        }
      }
    },
    [requestCoachTip, scheduleAiStallWatch],
  );

  const conversation = useConversation({
    onConnect: () => {
      greetingStartedAtSecRef.current = null;
      suppressReportRef.current = false;
      setElapsed(0);
      setGreetingCountdown(4);
      setGreetingTimedOut(false);
      setGreetingStarted(false);
      setAiStalled(false);
      setConnectionStatus("connected");
      surveyClosingRef.current = false;
      setPhaseSync({ kind: "live" });
      if (assignedCustomerContextRef.current) {
        try {
          conversation.sendContextualUpdate(assignedCustomerContextRef.current);
        } catch {
          // ignore if disconnected immediately
        }
      }
    },
    onStatusChange: ({ status }) => {
      setConnectionStatus(status);
    },
    onModeChange: ({ mode }) => {
      setConversationMode(mode);
      if (mode === "speaking") {
        if (aiStallTimerRef.current !== null) {
          clearTimeout(aiStallTimerRef.current);
          aiStallTimerRef.current = null;
        }
        setAiStalled(false);
      }
    },
    onVadScore: ({ vadScore }) => {
      // RFC-0055 Tarea 1 & 4: Detectar inicio real del saludo por actividad vocal por encima del umbral.
      if (
        phaseRef.current === "live" &&
        startedAtRef.current !== null &&
        greetingStartedAtSecRef.current === null &&
        vadScore >= VAD_SPEECH_THRESHOLD
      ) {
        const secsFromStart = (Date.now() - startedAtRef.current) / 1000;
        if (secsFromStart >= 0.15) {
          greetingStartedAtSecRef.current = secsFromStart;
          setGreetingStarted(true);
        }
      }
    },
    onMessage: handleMessage,
    onDisconnect: (details) => {
      clearTimers();
      releaseMicStream();
      setConnectionStatus("disconnected");
      if (suppressReportRef.current) {
        suppressReportRef.current = false;
        return;
      }
      if (phaseRef.current !== "live") return;
      if (details?.reason === "error") {
        setPhaseSync({
          kind: "blocked",
          reason: "connection",
          detail: "La conexión de voz con ElevenLabs se interrumpió inesperadamente. Puedes reiniciar la práctica para reanudar sin sesiones duplicadas.",
        });
        return;
      }
      const durationSec = startedAtRef.current === null ? elapsed : Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      durationRef.current = durationSec;
      const runId = activeRunIdRef.current;
      setPhaseSync({ kind: "evaluating" });
      void finalizeReport(turnsRef.current, durationSec, conversationIdRef.current, runId, greetingStartedAtSecRef.current);
    },
    onError: () => {
      clearTimers();
      if (phaseRef.current === "connecting" || phaseRef.current === "preparing") {
        setPhaseSync({ kind: "blocked", reason: "connection" });
      } else if (phaseRef.current === "live") {
        setAiStalled(true);
      }
    },
  });

  const endCall = useCallback(async () => {
    clearTimers();
    const durationSec = startedAtRef.current === null ? elapsed : Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    durationRef.current = durationSec;
    const runId = activeRunIdRef.current;
    const capturedTurns = turnsRef.current;
    const convId = conversationIdRef.current;
    const greetingStartSec = greetingStartedAtSecRef.current;
    setPhaseSync({ kind: "evaluating" });
    try {
      await conversation.endSession();
    } catch {
      // already disconnected
    }
    releaseMicStream();
    await finalizeReport(capturedTurns, durationSec, convId, runId, greetingStartSec);
  }, [clearTimers, conversation, elapsed, finalizeReport, releaseMicStream, setPhaseSync]);

  // RFC-0055 Tarea 3 & 6: Limpieza segura de sesión previa (evita sesiones duplicadas).
  const cleanupActiveSession = useCallback(async () => {
    suppressReportRef.current = true;
    activeRunIdRef.current += 1;
    clearTimers();
    try {
      await conversation.endSession();
    } catch {
      // ignore if no active session
    }
    releaseMicStream();
    suppressReportRef.current = false;
  }, [clearTimers, conversation, releaseMicStream]);

  const handleRestartPractice = useCallback(async () => {
    if (practiceMode === "exam") return;
    await cleanupActiveSession();
    resetSessionState();
    setPhaseSync({ kind: "idle" });
  }, [cleanupActiveSession, practiceMode, resetSessionState, setPhaseSync]);

  const handleReportExamIncident = useCallback(() => {
    const timestamp = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const message = `Incidencia técnica registrada (${timestamp}) para el escenario «${scenario.title}». Solicita autorización de tu supervisor o administrador para reiniciar la evaluación oficial.`;
    setExamIncidentLogged(message);
    setConfirmRestart(false);
    const examId = getExamAssignmentIdFromUrl();
    if (examId) {
      void reportExamIncident(examId, message).then((res) => {
        if (res.message) setExamIncidentLogged(res.message);
      });
    }
  }, [scenario.title]);

  useEffect(() => {
    endCallRef.current = endCall;
  }, [endCall]);

  // Limpiar recursos de voz/audio al desmontar para no bloquear la siguiente práctica.
  useEffect(() => {
    return () => {
      suppressReportRef.current = true;
      clearTimers();
      releaseMicStream();
    };
  }, [clearTimers, releaseMicStream]);

  // Cronómetro de llamada y regla de 4 segundos para saludo inicial del asesor
  useEffect(() => {
    if (phase.kind !== "live") return;
    if (startedAtRef.current === null) {
      startedAtRef.current = Date.now();
    }
    const interval = setInterval(() => {
      if (startedAtRef.current === null) return;
      const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setElapsed(secs);
      const remaining = Math.max(0, 4 - secs);
      setGreetingCountdown(remaining);
    }, 250);

    const greetingTimer = setTimeout(() => {
      const advisorSpoke = turnsRef.current.some((t) => t.role === "advisor");
      const startedOnTime = greetingStartedAtSecRef.current !== null || advisorSpoke;
      if (!startedOnTime && phaseRef.current === "live") {
        setGreetingTimedOut(true);
        try {
          conversation.sendContextualUpdate(
            "Han pasado 4 segundos desde que conectó la llamada entrante y el asesor aún no INICIÓ el saludo. Habla ahora como cliente preguntando si hay alguien en línea y exponiendo brevemente el motivo de tu llamada.",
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
    if (startingRef.current) return;
    if (!voiceReady) {
      setPhaseSync({ kind: "blocked", reason: "unavailable" });
      return;
    }
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setPhaseSync({ kind: "blocked", reason: "insecure" });
      return;
    }

    startingRef.current = true;
    try {
      await cleanupActiveSession();
      resetSessionState();
      setExamIncidentLogged(null);
      setPhaseSync({ kind: "preparing" });

      try {
        const stream = await acquireNoiseReducedMicStream();
        micStreamRef.current = stream;
        stream.getTracks().forEach((track) => track.stop());
        micStreamRef.current = null;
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
      setConnectionStatus("connecting");
      const [res, customerRes] = await Promise.all([
        fetch(`/api/voice/token?scenarioId=${encodeURIComponent(scenario.id)}`, { cache: "no-store" }),
        fetch(`/api/simulation-customers/random?academy=${encodeURIComponent(academy)}`, { cache: "no-store" }).catch(() => null),
      ]);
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

      const normalizedAcademy = academy.trim().toLowerCase();
      let dynamicVariables: Record<string, string | number | boolean> | undefined;
      if (normalizedAcademy !== "comercial") {
        if (!customerRes || !customerRes.ok) {
          setPhaseSync({
            kind: "blocked",
            reason: "connection",
            detail: "No se pudo cargar un cliente real de BD_datos de clientes para esta simulación. Intenta nuevamente.",
          });
          return;
        }
        const customerBody = (await customerRes.json().catch(() => ({}))) as {
          contextPrompt?: string | null;
          dynamicVariables?: Record<string, string | number | boolean> | null;
          excluded?: boolean;
        };
        if (!customerBody.dynamicVariables || typeof customerBody.dynamicVariables !== "object") {
          setPhaseSync({
            kind: "blocked",
            reason: "connection",
            detail: "No hay clientes activos disponibles en BD_datos de clientes para esta academia.",
          });
          return;
        }
        dynamicVariables = customerBody.dynamicVariables;
        if (typeof customerBody.contextPrompt === "string" && customerBody.contextPrompt.trim().length > 0) {
          assignedCustomerContextRef.current = customerBody.contextPrompt;
          setHasAssignedCustomer(true);
        }
      }

      const { token, conversationId } = (await res.json()) as { token: string; conversationId?: string };
      conversationIdRef.current = conversationId ?? null;
      const examId = getExamAssignmentIdFromUrl();
      if (practiceMode === "exam" && examId) {
        examStartedAtRef.current = new Date().toISOString();
        void markExamStarted(examId);
      }
      await conversation.startSession({
        conversationToken: token,
        connectionType: "webrtc",
        ...(dynamicVariables ? { dynamicVariables } : {}),
      });
    } catch {
      setConnectionStatus("disconnected");
      setPhaseSync({ kind: "blocked", reason: "connection" });
    } finally {
      startingRef.current = false;
    }
  }, [academy, cleanupActiveSession, conversation, practiceMode, resetSessionState, scenario.id, setPhaseSync, voiceReady]);

  if (phase.kind === "report") {
    return (
      <div className="flex flex-col gap-lg">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          {practiceMode === "exam" ? (
            <ButtonLink href="/evaluaciones" variant="secondary">
              Volver a Evaluaciones
            </ButtonLink>
          ) : (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                resetSessionState();
                setPhaseSync({ kind: "idle" });
              }}
            >
              <RotateCcw aria-hidden="true" className="size-4" /> Practicar otro intento
            </Button>
          )}
          <ButtonLink href={practiceMode === "exam" ? "/mis-certificaciones" : "/entrenador-atc"} variant="ghost">
            {practiceMode === "exam" ? "Ver Mis Certificaciones" : "Elegir otro escenario"}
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

  const advisorHasSpoken = greetingStarted || turns.some((t) => t.role === "advisor");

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
            <div className="flex flex-wrap items-center justify-between gap-sm rounded-md border border-border bg-surface-subtle p-md">
              <div className="flex items-center gap-sm">
                <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-orange-text" />
                <div>
                  <p className="font-medium text-ink">
                    {phase.kind === "preparing" ? "Verificando micrófono con reducción de ruido…" : "Timbrado entrante conectado…"}
                  </p>
                  <p className="text-meta text-ink-muted">Prepárate para iniciar tu saludo dentro de los primeros 4 segundos.</p>
                </div>
              </div>
              <Button type="button" size="sm" variant="secondary" onClick={() => setConfirmRestart(true)}>
                <RotateCcw aria-hidden="true" className="size-3.5" /> Reiniciar práctica
              </Button>
            </div>
          ) : null}

          {phase.kind === "live" ? (
            <div className="flex flex-col gap-md">
              <div className="flex flex-wrap items-center justify-between gap-sm rounded-md border border-border bg-surface-subtle p-md">
                <div className="flex items-center gap-sm">
                  <AudioLines aria-hidden="true" className="size-5 text-orange-text" />
                  <div>
                    <p className="font-medium text-ink">
                      En llamada · {formatClock(elapsed)}{" "}
                      <span className="text-meta font-normal text-ink-muted">
                        ({connectionStatus === "connected" ? (conversationMode === "speaking" ? "Cliente hablando" : "Escuchando") : connectionStatus})
                      </span>
                    </p>
                    <p className="text-meta text-ink-muted">
                      Máximo {formatClock(MAX_CALL_SECONDS)}
                      {hasAssignedCustomer ? " · Cliente real asignado (solicita los datos en llamada)" : ""}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-xs">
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
                  <Button type="button" variant="secondary" onClick={() => setConfirmRestart(true)}>
                    <RotateCcw aria-hidden="true" className="size-4" /> Reiniciar práctica
                  </Button>
                  <Button type="button" variant="primary" onClick={endCall}>
                    <PhoneOff aria-hidden="true" className="size-4" /> Colgar y evaluar
                  </Button>
                </div>
              </div>

              {aiStalled ? (
                <div className="flex flex-wrap items-center justify-between gap-sm rounded-md border border-orange-soft bg-orange-soft/60 px-sm py-xs text-meta text-orange-text">
                  <span className="flex items-center gap-xs">
                    <AlertTriangle aria-hidden="true" className="size-4 shrink-0" />
                    La IA está tardando en responder o se detectó silencio prolongado.
                  </span>
                  {practiceMode === "training" ? (
                    <Button type="button" size="sm" variant="secondary" onClick={() => setConfirmRestart(true)}>
                      <RotateCcw aria-hidden="true" className="size-3.5" /> Reiniciar práctica
                    </Button>
                  ) : (
                    <Button type="button" size="sm" variant="secondary" onClick={handleReportExamIncident}>
                      <ShieldAlert aria-hidden="true" className="size-3.5" /> Reportar incidencia
                    </Button>
                  )}
                </div>
              ) : null}

              {!advisorHasSpoken && !greetingTimedOut ? (
                <div className="flex items-center gap-xs rounded-md bg-orange-soft px-sm py-xs text-meta text-orange-text">
                  <Clock aria-hidden="true" className="size-4 shrink-0" />
                  <span>
                    Inicia tu saludo antes de <strong>{greetingCountdown} s</strong> («Bienvenido a WIN, te saluda… ¿Con quién tengo el gusto?»). La duración total del saludo no se penaliza.
                  </span>
                </div>
              ) : null}

              <Meter value={Math.min(100, Math.round((elapsed / MAX_CALL_SECONDS) * 100))} />

              <div className="max-h-72 overflow-y-auto rounded-md border border-border p-sm">
                {turns.length === 0 ? (
                  <p className="text-meta text-ink-muted">Esperando el inicio de tu saludo…</p>
                ) : (
                  <ul className="flex flex-col gap-xs">
                    {turns.map((turn) => (
                      <li key={turn.key} className={cn("text-body", turn.role === "advisor" ? "text-ink" : "text-ink-muted")}>
                        <span className="font-medium text-ink">
                          {turn.role === "advisor" ? "Asesor" : "Cliente"}:{" "}
                        </span>
                        <span>{turn.text}</span>
                        {turn.uncertain ? (
                          <span className="ml-xs text-micro text-ink-muted">(segmento corto / no verificable)</span>
                        ) : null}
                      </li>
                    ))}
                    <li ref={transcriptEndRef} />
                  </ul>
                )}
              </div>
              <p className="text-micro text-ink-muted">
                Audio con supresión de ruido, cancelación de eco y control automático de ganancia (sujeto al dispositivo y navegador).
              </p>
            </div>
          ) : null}

          {confirmRestart ? (
            <div className="rounded-md border border-border bg-surface-subtle p-md">
              {practiceMode === "training" ? (
                <div className="flex flex-col gap-sm">
                  <p className="font-medium text-ink">¿Deseas reiniciar esta práctica de entrenamiento?</p>
                  <p className="text-meta text-ink-muted">
                    Se cerrará la conexión de voz actual, se liberará el micrófono y se restablecerán cronómetro, conversación, escenario y hostilidad inicial.
                  </p>
                  <div className="flex flex-wrap gap-sm">
                    <Button type="button" size="sm" variant="primary" onClick={() => void handleRestartPractice()}>
                      <RotateCcw aria-hidden="true" className="size-3.5" /> Sí, reiniciar práctica
                    </Button>
                    <Button type="button" size="sm" variant="secondary" onClick={() => setConfirmRestart(false)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-sm">
                  <p className="flex items-center gap-xs font-medium text-ink">
                    <ShieldAlert aria-hidden="true" className="size-4 text-orange-text" />
                    Reinicio restringido en Modo Examen
                  </p>
                  <p className="text-meta text-ink-muted">
                    En evaluaciones oficiales no se permiten reinicios libres. Si ocurrió un problema técnico (micrófono, auriculares o conexión), registra una incidencia para autorización.
                  </p>
                  <div className="flex flex-wrap gap-sm">
                    <Button type="button" size="sm" variant="primary" onClick={handleReportExamIncident}>
                      Reportar incidencia técnica
                    </Button>
                    <Button type="button" size="sm" variant="secondary" onClick={() => setConfirmRestart(false)}>
                      Continuar examen
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {examIncidentLogged ? (
            <Notice tone="note" title="Incidencia técnica registrada">
              {examIncidentLogged}
            </Notice>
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
