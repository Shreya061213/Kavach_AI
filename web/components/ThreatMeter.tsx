"use client";
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ThreatMeter — Live Threat Score Gauge
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import { motion } from "framer-motion";
import { getThreatColor, getThreatLevel, getThreatLabel } from "@/lib/utils";

interface ThreatMeterProps {
  score: number;
  label?: string;
  compact?: boolean;
}

export default function ThreatMeter({ score, label, compact = false }: ThreatMeterProps) {
  const color = getThreatColor(score);
  const level = getThreatLevel(score);
  const levelLabel = getThreatLabel(level);

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${color}80, ${color})` }}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        <span className="font-orbitron font-bold text-sm" style={{ color, minWidth: 36 }}>
          {score}
        </span>
      </div>
    );
  }

  // Arc gauge
  const radius = 54;
  const circumference = Math.PI * radius; // half-circle
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      {label && (
        <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.4)" }}>
          {label}
        </span>
      )}

      <div className="relative" style={{ width: 140, height: 80 }}>
        {/* Background arc */}
        <svg width="140" height="80" viewBox="0 0 140 80" className="absolute inset-0">
          <path
            d="M 14 74 A 56 56 0 0 1 126 74"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Colored arc */}
          <motion.path
            d="M 14 74 A 56 56 0 0 1 126 74"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          />
          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const angle = -180 + tick * 1.8;
            const rad = (angle * Math.PI) / 180;
            const cx = 70 + 56 * Math.cos(rad);
            const cy = 74 + 56 * Math.sin(rad);
            return (
              <circle key={tick} cx={cx} cy={cy} r="2" fill="rgba(255,255,255,0.2)" />
            );
          })}
        </svg>

        {/* Center score */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <motion.span
            className="font-orbitron font-black"
            style={{ fontSize: 26, color, textShadow: `0 0 15px ${color}` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {score}
          </motion.span>
        </div>
      </div>

      {/* Level badge */}
      <motion.div
        className="px-3 py-1 rounded-full font-mono text-xs font-bold tracking-widest uppercase"
        style={{
          background: `${color}18`,
          border: `1px solid ${color}40`,
          color,
          boxShadow: `0 0 12px ${color}30`,
        }}
        animate={{ opacity: [1, 0.7, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        {levelLabel}
      </motion.div>
    </div>
  );
}
