"use client";
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ShieldOrb — Animated AI Shield Core
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import { motion } from "framer-motion";

interface ShieldOrbProps {
  pulseLevel?: number; // 0=calm, 1=alert, 2=danger, 3=critical
  protectionScore?: number;
  size?: number;
}

const LEVEL_COLORS = [
  { primary: "#00f5ff", secondary: "#0066ff", glow: "rgba(0,245,255,0.4)" },
  { primary: "#ffd600", secondary: "#ff6d00", glow: "rgba(255,214,0,0.4)"  },
  { primary: "#ff6d00", secondary: "#ff1744", glow: "rgba(255,109,0,0.45)" },
  { primary: "#ff1744", secondary: "#7c3aed", glow: "rgba(255,23,68,0.5)"  },
];

export default function ShieldOrb({ pulseLevel = 0, protectionScore = 96, size = 220 }: ShieldOrbProps) {
  const colors = LEVEL_COLORS[Math.min(pulseLevel, 3)];
  const speed  = [3, 2.2, 1.6, 1.0][Math.min(pulseLevel, 3)];

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>

      {/* Outer rotating ring */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ border: `1.5px dashed ${colors.primary}30` }}
        animate={{ rotate: 360 }}
        transition={{ duration: speed * 4, repeat: Infinity, ease: "linear" }}
      />

      {/* Second rotating ring (reverse) */}
      <motion.div
        className="absolute rounded-full"
        style={{
          inset: "12px",
          border: `1px solid ${colors.secondary}25`,
        }}
        animate={{ rotate: -360 }}
        transition={{ duration: speed * 5, repeat: Infinity, ease: "linear" }}
      />

      {/* Pulse rings */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            inset: "20px",
            border: `1px solid ${colors.primary}`,
            opacity: 0,
          }}
          animate={{ scale: [1, 1.8, 2.4], opacity: [0.6, 0.2, 0] }}
          transition={{
            duration: speed,
            repeat: Infinity,
            delay: i * (speed / 3),
            ease: "easeOut",
          }}
        />
      ))}

      {/* Core glass orb */}
      <motion.div
        className="relative rounded-full flex items-center justify-center"
        style={{
          width: size * 0.62,
          height: size * 0.62,
          background: `radial-gradient(circle at 35% 35%, ${colors.primary}22, ${colors.secondary}18, #0a0f1e 70%)`,
          border: `1.5px solid ${colors.primary}40`,
          boxShadow: `0 0 40px ${colors.glow}, inset 0 0 30px ${colors.primary}10`,
        }}
        animate={{ scale: [1, 1.03, 1] }}
        transition={{ duration: speed, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Shield SVG */}
        <motion.svg
          width={size * 0.32}
          height={size * 0.32}
          viewBox="0 0 24 24"
          fill="none"
          animate={{ filter: [`drop-shadow(0 0 8px ${colors.primary})`, `drop-shadow(0 0 18px ${colors.primary})`, `drop-shadow(0 0 8px ${colors.primary})`] }}
          transition={{ duration: speed, repeat: Infinity }}
        >
          <path
            d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"
            fill={`${colors.primary}22`}
            stroke={colors.primary}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M9 12l2 2 4-4"
            stroke={colors.primary}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>

        {/* Score label */}
        <div className="absolute bottom-4 flex flex-col items-center">
          <span
            className="font-orbitron font-bold leading-none"
            style={{ fontSize: size * 0.085, color: colors.primary, textShadow: `0 0 12px ${colors.primary}` }}
          >
            {protectionScore}%
          </span>
          <span className="font-mono uppercase tracking-widest" style={{ fontSize: size * 0.04, color: `${colors.primary}80` }}>
            Protected
          </span>
        </div>
      </motion.div>

      {/* Scan line */}
      <motion.div
        className="absolute left-0 right-0 rounded-full overflow-hidden pointer-events-none"
        style={{ top: "20px", bottom: "20px" }}
      >
        <motion.div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            height: "2px",
            background: `linear-gradient(90deg, transparent, ${colors.primary}, transparent)`,
          }}
          animate={{ top: ["0%", "100%"] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>
    </div>
  );
}
