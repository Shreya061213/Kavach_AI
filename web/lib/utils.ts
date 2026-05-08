// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ShieldSense — Utility Functions
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { ThreatLevel } from "./mockData";

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getThreatColor(score: number): string {
  if (score >= 90) return "#ff1744";
  if (score >= 70) return "#ff6d00";
  if (score >= 50) return "#ffd600";
  if (score >= 30) return "#00e676";
  return "#00f5ff";
}

export function getThreatLevel(score: number): ThreatLevel {
  if (score >= 90) return "critical";
  if (score >= 70) return "high";
  if (score >= 50) return "medium";
  if (score >= 30) return "low";
  return "safe";
}

export function getThreatLabel(level: ThreatLevel): string {
  const labels: Record<ThreatLevel, string> = {
    critical: "CRITICAL",
    high: "HIGH RISK",
    medium: "MEDIUM",
    low: "LOW RISK",
    safe: "SAFE",
  };
  return labels[level];
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
