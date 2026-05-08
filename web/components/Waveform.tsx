"use client";
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Waveform — Live Audio Waveform Visualizer
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface WaveformProps {
  intensity?: number; // 0.0 – 1.0
  isActive?: boolean;
  color?: string;
  barCount?: number;
  height?: number;
}

export default function Waveform({
  intensity = 0.5,
  isActive = true,
  color = "#00f5ff",
  barCount = 40,
  height = 80,
}: WaveformProps) {
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    if (isActive) {
      const interval = setInterval(() => setPulse((p) => p + 1), 500);
      return () => clearInterval(interval);
    }
  }, [isActive]);

  return (
    <div className="flex items-center gap-[3px]" style={{ height }}>
      {Array.from({ length: barCount }).map((_, i) => {
        const centerDist = Math.abs(i - barCount / 2) / (barCount / 2);
        const baseHeight = (1 - centerDist * 0.5) * intensity;
        const delay = (i / barCount) * 0.4;

        return (
          <motion.div
            key={`${i}-${pulse}`}
            className="rounded-full flex-shrink-0"
            style={{
              width: 3,
              background: isActive
                ? `linear-gradient(to top, ${color}40, ${color})`
                : "rgba(255,255,255,0.1)",
              boxShadow: isActive ? `0 0 6px ${color}60` : "none",
            }}
            animate={
              isActive
                ? {
                    height: [
                      Math.max(4, height * baseHeight * 0.3),
                      Math.max(6, height * baseHeight * (0.4 + Math.random() * 0.6)),
                      Math.max(4, height * baseHeight * 0.3),
                    ],
                  }
                : { height: 4 }
            }
            transition={{
              duration: 0.5,
              delay: delay,
              ease: "easeInOut",
            }}
          />
        );
      })}
    </div>
  );
}
