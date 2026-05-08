"use client";
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ThreatCard — SMS / Call threat display card
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import { motion } from "framer-motion";
import { getThreatColor, getThreatLabel, formatTimestamp } from "@/lib/utils";
import type { SMSThreat, CallThreat } from "@/lib/mockData";

type Props =
  | { type: "sms";  threat: SMSThreat;  index?: number }
  | { type: "call"; threat: CallThreat; index?: number };

export default function ThreatCard(props: Props) {
  const { type, threat, index = 0 } = props;
  const color = getThreatColor(threat.threat_score);
  const levelLabel = getThreatLabel(threat.threat_level);

  const statusColors: Record<string, string> = {
    blocked: "#ff1744",
    flagged:  "#ffd600",
    safe:     "#00e676",
  };

  return (
    <motion.div
      layout
      className="glass-card p-4 cursor-pointer group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base flex-shrink-0">
            {type === "sms" ? "💬" : "📞"}
          </span>
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold truncate" style={{ color: "rgba(255,255,255,0.9)" }}>
              {type === "sms" ? (threat as SMSThreat).sender : (threat as CallThreat).caller_display}
            </p>
            {type === "call" && (
              <p className="font-mono text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>
                {(threat as CallThreat).caller}
              </p>
            )}
          </div>
        </div>

        {/* Score + status */}
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <div
            className="px-2 py-0.5 rounded-full font-orbitron font-bold text-xs"
            style={{ background: `${color}18`, color, border: `1px solid ${color}40` }}
          >
            {threat.threat_score}
          </div>
          <div
            className="px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider"
            style={{
              background: `${statusColors[threat.status]}15`,
              color: statusColors[threat.status],
              border: `1px solid ${statusColors[threat.status]}30`,
            }}
          >
            {threat.status}
          </div>
        </div>
      </div>

      {/* Message preview (SMS only) */}
      {type === "sms" && (
        <p className="text-xs mb-3 line-clamp-2 leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
          {(threat as SMSThreat).message}
        </p>
      )}

      {/* Call info (Call only) */}
      {type === "call" && (
        <div className="flex items-center gap-3 mb-3">
          {(threat as CallThreat).is_deepfake && (
            <div
              className="flex items-center gap-1 px-2 py-1 rounded-lg"
              style={{ background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)" }}
            >
              <span className="text-xs">🤖</span>
              <span className="font-mono text-[10px] font-bold" style={{ color: "#a78bfa" }}>
                DEEPFAKE {Math.round((threat as CallThreat).voice_clone_probability * 100)}%
              </span>
            </div>
          )}
          <span className="font-mono text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>
            Duration: {Math.floor((threat as CallThreat).duration / 60)}m {(threat as CallThreat).duration % 60}s
          </span>
        </div>
      )}

      {/* Threat score bar */}
      <div className="mb-3">
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${color}60, ${color})` }}
            initial={{ width: 0 }}
            animate={{ width: `${threat.threat_score}%` }}
            transition={{ duration: 1, ease: "easeOut", delay: index * 0.08 + 0.2 }}
          />
        </div>
      </div>

      {/* Tactic tags */}
      <div className="flex flex-wrap gap-1">
        {threat.manipulation_tactics.slice(0, 3).map((tactic) => (
          <span
            key={tactic}
            className="px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wide"
            style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            {tactic}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <span className="font-mono text-[9px]" style={{ color: "rgba(255,255,255,0.25)" }}>
          {formatTimestamp(threat.timestamp)}
        </span>
        <span
          className="font-mono text-[9px] uppercase tracking-widest"
          style={{ color }}
        >
          {levelLabel}
        </span>
      </div>
    </motion.div>
  );
}
