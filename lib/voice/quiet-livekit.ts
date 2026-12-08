"use client";

import { LoggerNames, setLogLevel } from "livekit-client";

/**
 * LiveKit (the WebRTC transport under the ElevenLabs SDK) logs
 * "error reading from signal stream" through console.error whenever the agent
 * room closes at the end of a call. The SDK still reports the disconnect via
 * `onDisconnect`, so the log is noise, but the Next.js dev overlay shows it as
 * an error. This drops only that exact message while a voice session is mounted.
 */
const BENIGN_SIGNAL_LOG = "error reading from signal stream";

/** Installs the filter; returns a cleanup that restores console.error. */
export function silenceBenignSignalLog(): () => void {
  const original = console.error;
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].startsWith(BENIGN_SIGNAL_LOG)) return;
    original(...args);
  };
  // loglevel binds console methods when a level is set, so rebind the signal logger
  // to pick up the filter (and again on cleanup to drop it).
  setLogLevel("info", LoggerNames.Signal);
  return () => {
    console.error = original;
    setLogLevel("info", LoggerNames.Signal);
  };
}
