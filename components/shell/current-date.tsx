"use client";

import { useSyncExternalStore } from "react";

import { formatLocalTime, formatSpanishDate } from "@/lib/format";

function subscribeToClock(callback: () => void): () => void {
  const timer = setInterval(callback, 15_000);
  return () => clearInterval(timer);
}

function getClientDateTimeLabel(): string {
  const now = new Date();
  return `${formatSpanishDate(now)} · ${formatLocalTime(now)}`;
}

function getServerDateTimeLabel(): string {
  return "";
}

/**
 * Muestra la fecha y hora local vigente del sistema operativo sin desfase de
 * hidratación ni valores fijos simulados (RFC-0021).
 */
export function CurrentDate() {
  const label = useSyncExternalStore(
    subscribeToClock,
    getClientDateTimeLabel,
    getServerDateTimeLabel,
  );
  return <span>{label || "\u00A0"}</span>;
}
