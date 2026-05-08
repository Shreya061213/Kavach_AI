export type ThreatLevel = "low" | "medium" | "high" | "critical";
export type WaveformState = "calm" | "scanning" | "danger";

export interface ThreatEvent {
  id: string;
  source: "sms" | "call" | "system";
  message: string;
  score: number;
  level: ThreatLevel;
  timestamp: string;
}

export interface TranscriptEvent {
  id: string;
  speaker: "caller" | "system";
  text: string;
  confidence: number;
  timestamp: string;
}

export interface DeepfakeAlertEvent {
  id: string;
  risk: number;
  message: string;
  timestamp: string;
}

export interface CoachMessageEvent {
  id: string;
  tone: "calm" | "warning" | "critical";
  message: string;
  timestamp: string;
}

export interface WsEnvelope<T> {
  event: string;
  channel: string;
  timestamp: string;
  payload: T;
}
